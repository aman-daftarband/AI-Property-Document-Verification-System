import logging
from fuzzywuzzy import fuzz

logger = logging.getLogger(__name__)

FIELD_WEIGHTS = {
    'survey_number':       0.30,
    'owner_name':          0.25,
    'registration_number': 0.20,
    'property_address':    0.15,
    'registration_date':   0.10,
}

# Optional fields that are not in the core P1 weight matrix but can be verified
OPTIONAL_FIELD_WEIGHTS = {
    'property_area':    0.05,
    'authority_name':   0.05,
}

def score_field(extracted: str, expected: str) -> float:
    """
    Computes fuzzy match percentage (0.0 to 1.0) between extracted and expected text.
    Handles None, lists, numbers, and strings gracefully.
    """
    if extracted is None or expected is None:
        return 0.0
    
    extracted_str = str(extracted).strip().lower()
    expected_str = str(expected).strip().lower()

    if not extracted_str or not expected_str:
        return 0.0

    # Token sort ratio is perfect here because names or addresses can be slightly reordered
    # (e.g. "John Smith" vs "Smith John")
    ratio = fuzz.token_sort_ratio(extracted_str, expected_str)
    return ratio / 100.0

def calculate_confidence(extracted_fields: dict, db_record: dict) -> dict:
    """
    Calculates weighted confidence score and risk level based on fuzzy matching.
    
    Returns:
        dict: {
            'confidence_score': float (0-100),
            'risk_level': str ('LOW', 'MEDIUM', 'HIGH'),
            'field_scores': dict,
            'ocr_accuracy': float (0-100)
        }
    """
    if not extracted_fields:
        extracted_fields = {}
    if not db_record:
        db_record = {}

    field_scores = {}
    weighted_sum = 0.0
    weight_total = 0.0
    
    # Track how many fields were successfully extracted (non-empty)
    extracted_count = 0
    total_fields = len(FIELD_WEIGHTS) + len(OPTIONAL_FIELD_WEIGHTS)

    # Core P1 weights
    for field, weight in FIELD_WEIGHTS.items():
        extracted_val = extracted_fields.get(field)
        expected_val = db_record.get(field)
        
        if extracted_val and str(extracted_val).strip():
            extracted_count += 1
            
        score = score_field(extracted_val, expected_val)
        field_scores[field] = round(score * 100, 1)
        weighted_sum += score * weight
        weight_total += weight

    # Optional fields
    for field, weight in OPTIONAL_FIELD_WEIGHTS.items():
        extracted_val = extracted_fields.get(field)
        expected_val = db_record.get(field)
        
        if extracted_val and str(extracted_val).strip():
            extracted_count += 1
            
        score = score_field(extracted_val, expected_val)
        field_scores[field] = round(score * 100, 1)
        # We only add optional fields to weights if they are present in expected/db record
        if expected_val and str(expected_val).strip():
            weighted_sum += score * weight
            weight_total += weight

    # Calculate final confidence
    confidence = (weighted_sum / weight_total) if weight_total > 0 else 0.0
    confidence_percentage = round(confidence * 100, 2)
    
    # Calculate OCR Accuracy based on fields successfully extracted
    ocr_accuracy = round((extracted_count / total_fields) * 100, 2)

    # Risk level classification
    if confidence_percentage >= 85.0:
        risk_level = 'LOW'
    elif confidence_percentage >= 60.0:
        risk_level = 'MEDIUM'
    else:
        risk_level = 'HIGH'

    # Determine status matching
    if risk_level == 'LOW':
        status = 'VERIFIED'
    elif risk_level == 'MEDIUM':
        status = 'PENDING'
    else:
        status = 'MISMATCH'

    return {
        'confidence_score': confidence_percentage,
        'risk_level': risk_level,
        'field_scores': field_scores,
        'ocr_accuracy': ocr_accuracy,
        'status': status
    }
