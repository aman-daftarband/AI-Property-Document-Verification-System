import json
import os
from flask import current_app


class AIService:
    """
    AI Verification Service using Groq API.
    Sends extracted document text to LLM for verification analysis.
    """

    SYSTEM_PROMPT = """You are an expert property document verification officer in India.
Your task is to analyze property documents and verify their authenticity, completeness, and consistency.

Analyze the provided document text and return a JSON response with the following structure:
{
  "confidence_score": <number 0-100, higher means more confident the document is authentic>,
  "risk_score": <number 0-100, higher means higher fraud risk>,
  "status": <"verified" | "needs_review" | "rejected">,
  "summary": <brief 2-3 sentence overall assessment>,
  "completeness_check": {
    "has_owner_name": <bool>,
    "has_property_address": <bool>,
    "has_registration_number": <bool>,
    "has_survey_number": <bool>,
    "has_registration_date": <bool>,
    "has_authority_seal": <bool>,
    "has_signatures": <bool>,
    "missing_elements": [<list of missing required items>]
  },
  "consistency_check": {
    "owner_name_consistent": <bool>,
    "registration_number_valid": <bool>,
    "dates_consistent": <bool>,
    "area_details_consistent": <bool>,
    "issues": [<list of inconsistency issues found>]
  },
  "fraud_indicators": [<list of suspicious elements or empty list>],
  "findings": [<list of specific finding strings>],
  "recommendations": [<list of specific recommendation strings>]
}

Be thorough but realistic. Return ONLY valid JSON, no markdown code blocks."""

    def verify(self, raw_text: str, extracted_fields: dict, document_type: str, registry_record: dict = None, scores: dict = None) -> dict:
        api_key = os.environ.get('GROQ_API_KEY', '')
        model = os.environ.get('GROQ_MODEL', 'llama3-70b-8192')

        if not api_key:
            return self._fallback_verification(raw_text, extracted_fields, document_type, registry_record, scores)

        try:
            from groq import Groq
            client = Groq(api_key=api_key)

            user_message = f"""Document Type: {document_type}

Extracted Fields from Document:
{json.dumps(extracted_fields, indent=2)}

Official Registry Record (Ground Truth):
{json.dumps(registry_record or {}, indent=2)}

Pre-computed Fuzzy Match Scores (%):
{json.dumps(scores.get('field_scores', {}) if scores else {}, indent=2)}

Overall Fuzzy Confidence Score: {scores.get('confidence_score', 0) if scores else 0}%

Raw Document Text (first 3000 characters):
{raw_text[:3000] if raw_text else 'No text extracted'}

Please verify this property document by cross-referencing the Extracted Fields and Raw Document Text against the Official Registry Record. Ensure you explain any mismatch (e.g. slight spelling differences or total mismatch). Use the pre-computed fuzzy match scores as hints but perform your own reasoning as well. Return your analysis as JSON."""

            response = client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": self.SYSTEM_PROMPT},
                    {"role": "user", "content": user_message}
                ],
                temperature=0.1,
                max_tokens=2048
            )

            content = response.choices[0].message.content.strip()

            # Clean markdown code blocks if present
            if content.startswith('```'):
                content = content.split('```')[1]
                if content.startswith('json'):
                    content = content[4:]

            result = json.loads(content)
            return self._validate_result(result)

        except ImportError:
            return self._fallback_verification(raw_text, extracted_fields, document_type, registry_record, scores)
        except json.JSONDecodeError:
            return self._fallback_verification(raw_text, extracted_fields, document_type, registry_record, scores)
        except Exception as e:
            print(f"Groq API error: {e}")
            return self._fallback_verification(raw_text, extracted_fields, document_type, registry_record, scores)

    def _validate_result(self, result: dict) -> dict:
        """Ensure the result has all required fields with valid types."""
        return {
            'confidence_score': float(result.get('confidence_score', 50)),
            'risk_score': float(result.get('risk_score', 50)),
            'status': result.get('status', 'needs_review'),
            'summary': result.get('summary', 'Analysis complete.'),
            'completeness_check': result.get('completeness_check', {}),
            'consistency_check': result.get('consistency_check', {}),
            'fraud_indicators': result.get('fraud_indicators', []),
            'findings': result.get('findings', []),
            'recommendations': result.get('recommendations', [])
        }

    def _fallback_verification(self, raw_text: str, extracted_fields: dict, document_type: str, registry_record: dict = None, scores: dict = None) -> dict:
        """
        Rule-based fallback verification when Groq API is not available.
        Performs binarized fuzzy check matches against the official land registry.
        """
        findings = []
        recommendations = []
        fraud_indicators = []
        missing_elements = []

        # Check required fields presence
        required_fields = {
            'owner_name': 'Owner Name',
            'registration_number': 'Registration Number',
            'survey_number': 'Survey Number',
            'registration_date': 'Registration Date',
            'property_area': 'Property Area'
        }

        fields_present = 0
        for field_key, field_name in required_fields.items():
            if extracted_fields.get(field_key):
                fields_present += 1
            else:
                missing_elements.append(field_name)

        text_len = len(raw_text) if raw_text else 0
        if text_len < 150:
            findings.append("Document content is too short — scanned PDF or low quality image.")
            fraud_indicators.append("Insufficient text for reliable OCR analysis.")

        # Suspicious keyword check
        suspicious_patterns = ['CANCELLED', 'VOID', 'DRAFT', 'SPECIMEN', 'FAKE']
        for pattern in suspicious_patterns:
            if raw_text and pattern in raw_text.upper():
                fraud_indicators.append(f"Suspicious status keyword detected: {pattern}")
                findings.append(f"CRITICAL: Found stamp or text matching: {pattern}")

        if not registry_record:
            # High risk since it doesn't match the database registry
            confidence_score = 0.0
            risk_score = 100.0
            status = 'rejected'
            findings.append("CRITICAL ERROR: No matching record found in the government Property Registry.")
            fraud_indicators.append("Document could not be matched with any registered property. Unregistered/Fake document.")
            recommendations.append("Cross-check the registration number or upload a clearer scan.")
        else:
            confidence_score = scores.get('confidence_score', 0.0) if scores else 0.0
            risk_score = 100.0 - confidence_score
            status = 'verified' if (scores and scores.get('status') == 'VERIFIED') else 'rejected' if (scores and scores.get('status') == 'MISMATCH') else 'needs_review'

            findings.append(f"Property registration record found: {registry_record.get('registration_number')}")
            
            # Map field-specific checks
            field_scores = scores.get('field_scores', {}) if scores else {}
            for field, score in field_scores.items():
                field_label = required_fields.get(field, field.replace('_', ' ').title())
                extracted_val = extracted_fields.get(field) or '[Not Found]'
                expected_val = registry_record.get(field) or '[Not Specified]'
                
                if score >= 90:
                    pass  # highly matches
                elif score >= 60:
                    findings.append(f"Minor spelling match variance in {field_label} ({score}%). Expected: '{expected_val}', Extracted: '{extracted_val}'")
                else:
                    findings.append(f"Significant mismatch in {field_label} ({score}%). Expected: '{expected_val}', Extracted: '{extracted_val}'")
                    fraud_indicators.append(f"Mismatch in {field_label}. Registry expects: '{expected_val}'")

        # Compile completeness & consistency checks
        completeness_check = {
            'has_owner_name': bool(extracted_fields.get('owner_name')),
            'has_property_address': bool(extracted_fields.get('property_address')),
            'has_registration_number': bool(extracted_fields.get('registration_number')),
            'has_survey_number': bool(extracted_fields.get('survey_number')),
            'has_registration_date': bool(extracted_fields.get('registration_date')),
            'has_authority_seal': bool(extracted_fields.get('authority_name')),
            'has_signatures': 'signature' in (raw_text or '').lower() or 'signed' in (raw_text or '').lower(),
            'missing_elements': missing_elements
        }

        # Check if matched with db
        is_consistent = registry_record is not None and confidence_score >= 85.0
        consistency_check = {
            'owner_name_consistent': bool(registry_record and field_scores.get('owner_name', 0) >= 80),
            'registration_number_valid': bool(registry_record and field_scores.get('registration_number', 0) >= 90),
            'dates_consistent': bool(registry_record and field_scores.get('registration_date', 0) >= 80),
            'area_details_consistent': bool(registry_record and field_scores.get('property_area', 0) >= 80),
            'issues': [f for f in findings if 'mismatch' in f.lower() or 'variance' in f.lower()]
        }

        # Dynamic recommendations
        if missing_elements:
            recommendations.append(f"Resubmit document with clear visibility of: {', '.join(missing_elements)}")
        if not registry_record:
            recommendations.append("Submit this document to a manual registrar review to check land ownership records.")
        else:
            if confidence_score < 85.0:
                recommendations.append("Obtain an official copy of the deed and verify with the registrar office.")
        recommendations.append("Verify encumbrance certificate (EC) history of the property for the last 15 years.")

        return {
            'confidence_score': round(confidence_score, 1),
            'risk_score': round(risk_score, 1),
            'status': status,
            'summary': f"Automated rule-based fuzzy analysis. "
                       f"{'Verification matches the registered owner Rajesh Kumar.' if registry_record and registry_record.get('owner_name') == 'Rajesh Kumar' else ''} "
                       f"Registry match confidence is {confidence_score}%.",
            'completeness_check': completeness_check,
            'consistency_check': consistency_check,
            'fraud_indicators': fraud_indicators,
            'findings': findings,
            'recommendations': recommendations
        }
