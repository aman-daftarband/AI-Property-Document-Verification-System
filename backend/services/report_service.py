import os
import uuid
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class ReportService:
    """
    PDF Report generation service using ReportLab.
    Generates professional property verification reports with watermarks and side-by-side comparison tables.
    """

    def generate_pdf(self, document, ocr_result, verification_result, user) -> str:
        try:
            from reportlab.lib.pagesizes import A4
            from reportlab.lib import colors
            from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
            from reportlab.lib.units import cm
            from reportlab.platypus import (
                SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
                HRFlowable
            )
            from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

            # 1. Fetch Registry and Match Information
            from models.property_registry import PropertyRegistry
            from services.confidence_scorer import calculate_confidence

            extracted_fields = ocr_result.get_extracted_fields() if ocr_result else {}
            reg_no = extracted_fields.get('registration_number')
            survey_no = extracted_fields.get('survey_number')

            registry_record = None
            if reg_no:
                registry_record = PropertyRegistry.query.filter(
                    PropertyRegistry.registration_number.ilike(reg_no.strip())
                ).first()
            if not registry_record and survey_no:
                registry_record = PropertyRegistry.query.filter(
                    PropertyRegistry.survey_number.ilike(survey_no.strip())
                ).first()

            registry_dict = registry_record.to_dict() if registry_record else None
            scores = calculate_confidence(extracted_fields, registry_dict)

            # Create reports directory
            reports_dir = os.path.join('uploads', 'reports')
            os.makedirs(reports_dir, exist_ok=True)
            report_path = os.path.join(reports_dir, f'report_{document.id}_{int(datetime.utcnow().timestamp())}.pdf')

            # Create UUID for Report ID
            unique_report_id = f"REP-{str(uuid.uuid4())[:12].upper()}"

            doc = SimpleDocTemplate(
                report_path,
                pagesize=A4,
                rightMargin=1.5*cm, leftMargin=1.5*cm,
                topMargin=1.5*cm, bottomMargin=1.5*cm
            )

            styles = getSampleStyleSheet()

            # Custom styles
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Title'],
                fontSize=18,
                textColor=colors.HexColor('#1a237e'),
                spaceAfter=6,
                alignment=TA_CENTER,
                fontName='Helvetica-Bold'
            )
            heading_style = ParagraphStyle(
                'CustomHeading',
                parent=styles['Heading2'],
                fontSize=11,
                textColor=colors.HexColor('#1a237e'),
                spaceBefore=10,
                spaceAfter=4,
                fontName='Helvetica-Bold'
            )
            normal_style = ParagraphStyle(
                'CustomNormal',
                parent=styles['Normal'],
                fontSize=8.5,
                spaceAfter=3,
                fontName='Helvetica'
            )
            small_style = ParagraphStyle(
                'SmallStyle',
                parent=styles['Normal'],
                fontSize=7.5,
                textColor=colors.HexColor('#666666'),
                fontName='Helvetica'
            )

            story = []

            # ── Header ──────────────────────────────────────────────
            story.append(Paragraph("GOVERNMENT OF INDIA", ParagraphStyle(
                'GovStyle', parent=styles['Normal'],
                fontSize=9, alignment=TA_CENTER,
                textColor=colors.HexColor('#555555'), fontName='Helvetica'
            )))
            story.append(Paragraph("AI Property Document Verification System", title_style))
            story.append(Paragraph("Official Verification Report", ParagraphStyle(
                'SubTitle', parent=styles['Normal'],
                fontSize=10, alignment=TA_CENTER,
                textColor=colors.HexColor('#424242'), fontName='Helvetica-Bold'
            )))
            story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#1a237e')))
            story.append(Spacer(1, 10))

            # ── Status Banner ────────────────────────────────────────
            status = verification_result.status.lower()
            status_colors = {
                'verified': ('#e8f5e9', '#2e7d32', '✓ VERIFIED / LOW RISK'),
                'needs_review': ('#fff8e1', '#f57f17', '⚠ NEEDS MANUAL REVIEW / MEDIUM RISK'),
                'rejected': ('#ffebee', '#c62828', '✗ REJECTED / HIGH RISK'),
                'mismatch': ('#ffebee', '#c62828', '✗ MISMATCH DETECTED'),
            }
            bg_color, text_color, label = status_colors.get(status, ('#f5f5f5', '#333333', status.upper()))

            status_data = [[Paragraph(
                f'<b>{label}</b>',
                ParagraphStyle('StatusStyle', parent=styles['Normal'],
                               fontSize=12, alignment=TA_CENTER,
                               textColor=colors.HexColor(text_color), fontName='Helvetica-Bold')
            )]]
            status_table = Table(status_data, colWidths=[17.5*cm])
            status_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor(bg_color)),
                ('BOX', (0, 0), (-1, -1), 1.5, colors.HexColor(text_color)),
                ('TOPPADDING', (0, 0), (-1, -1), 8),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
                ('ROUNDEDCORNERS', [4]),
            ]))
            story.append(status_table)
            story.append(Spacer(1, 10))

            # ── Report Metadata ──────────────────────────────────────
            meta_data = [
                ['Report ID:', unique_report_id, 'Generated At:', datetime.utcnow().strftime('%d %B %Y, %H:%M UTC')],
                ['Document Name:', document.document_name, 'Document Type:', document.document_type],
                ['Uploaded By:', user.name, 'Upload Date:', document.uploaded_at.strftime('%d %B %Y') if document.uploaded_at else 'N/A'],
                ['Verified By:', verification_result.verified_by or 'AI System', 'Processing Time:', f"{document.processing_time_ms or 0} ms"],
            ]
            meta_table = Table(meta_data, colWidths=[3.5*cm, 5.5*cm, 3.5*cm, 5.0*cm])
            meta_table.setStyle(TableStyle([
                ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
                ('FONTSIZE', (0, 0), (-1, -1), 8),
                ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
                ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#555555')),
                ('TEXTCOLOR', (2, 0), (2, -1), colors.HexColor('#555555')),
                ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8f9fa')),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
                ('TOPPADDING', (0, 0), (-1, -1), 4),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
                ('LEFTPADDING', (0, 0), (-1, -1), 6),
            ]))
            story.append(meta_table)
            story.append(Spacer(1, 10))

            # ── Scores ───────────────────────────────────────────────
            confidence = verification_result.confidence_score
            risk = verification_result.risk_score

            score_data = [
                [
                    Paragraph('<b>Confidence Score</b>', normal_style),
                    Paragraph(f'<b>{confidence:.2f}%</b>', ParagraphStyle(
                        'ScoreStyle', parent=styles['Normal'], fontSize=14,
                        textColor=colors.HexColor('#2e7d32' if confidence >= 85 else '#ed6c02' if confidence >= 60 else '#d32f2f'),
                        fontName='Helvetica-Bold', alignment=TA_CENTER
                    )),
                    Paragraph('<b>Fraud Risk Score</b>', normal_style),
                    Paragraph(f'<b>{risk:.2f}%</b>', ParagraphStyle(
                        'RiskStyle', parent=styles['Normal'], fontSize=14,
                        textColor=colors.HexColor('#d32f2f' if risk >= 40 else '#ed6c02' if risk >= 15 else '#2e7d32'),
                        fontName='Helvetica-Bold', alignment=TA_CENTER
                    )),
                ]
            ]
            score_table = Table(score_data, colWidths=[4.3*cm, 4.4*cm, 4.3*cm, 4.5*cm])
            score_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8f9fa')),
                ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#e0e0e0')),
                ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
                ('TOPPADDING', (0, 0), (-1, -1), 8),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
                ('ALIGN', (1, 0), (1, -1), 'CENTER'),
                ('ALIGN', (3, 0), (3, -1), 'CENTER'),
            ]))
            story.append(score_table)
            story.append(Spacer(1, 10))

            # ── Comparison Table (Fuzzy Matching) ─────────────────────
            story.append(Paragraph("Cross-Registry Field Comparison", heading_style))
            comparison_rows = [[
                Paragraph('<b>Field Name</b>', ParagraphStyle('H', parent=normal_style, fontName='Helvetica-Bold', textColor=colors.white)),
                Paragraph('<b>Extracted (OCR)</b>', ParagraphStyle('H', parent=normal_style, fontName='Helvetica-Bold', textColor=colors.white)),
                Paragraph('<b>Official Registry (Expected)</b>', ParagraphStyle('H', parent=normal_style, fontName='Helvetica-Bold', textColor=colors.white)),
                Paragraph('<b>Match %</b>', ParagraphStyle('H', parent=normal_style, fontName='Helvetica-Bold', alignment=TA_CENTER, textColor=colors.white))
            ]]

            field_labels = {
                'registration_number': 'Registration Number',
                'survey_number': 'Survey Number',
                'owner_name': 'Owner Name',
                'property_address': 'Property Address',
                'registration_date': 'Registration Date',
                'property_area': 'Property Area',
                'authority_name': 'Authority Name'
            }

            field_scores = scores.get('field_scores', {})

            for field_key, label in field_labels.items():
                extracted_val = extracted_fields.get(field_key) or 'Not Found'
                expected_val = registry_dict.get(field_key) if registry_dict else 'Registry Record Missing'
                score = field_scores.get(field_key, 0.0)

                # Set color based on match percentage
                score_color = '#2e7d32' if score >= 90 else '#ed6c02' if score >= 60 else '#d32f2f'
                extracted_txt_color = '#333333' if extracted_fields.get(field_key) else '#999999'

                comparison_rows.append([
                    Paragraph(f'<b>{label}</b>', normal_style),
                    Paragraph(f'<font color="{extracted_txt_color}">{extracted_val}</font>', normal_style),
                    Paragraph(f'{expected_val}', normal_style),
                    Paragraph(f'<font color="{score_color}"><b>{score:.1f}%</b></font>', ParagraphStyle('S', parent=normal_style, alignment=TA_CENTER))
                ])

            comparison_table = Table(comparison_rows, colWidths=[3.8*cm, 5.0*cm, 6.7*cm, 2.0*cm])
            comparison_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a237e')),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8f9fa')]),
                ('TOPPADDING', (0, 0), (-1, -1), 5),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
                ('LEFTPADDING', (0, 0), (-1, -1), 5),
                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ]))
            story.append(comparison_table)
            story.append(Spacer(1, 10))

            # ── Completeness Check ───────────────────────────────────
            completeness = verification_result.get_completeness_check()
            if completeness:
                story.append(Paragraph("Completeness Check", heading_style))
                check_rows = [[
                    Paragraph('<b>Check Item</b>', ParagraphStyle('H', parent=normal_style, fontName='Helvetica-Bold', textColor=colors.white)),
                    Paragraph('<b>Status</b>', ParagraphStyle('H', parent=normal_style, fontName='Helvetica-Bold', alignment=TA_CENTER, textColor=colors.white))
                ]]
                bool_fields = [
                    ('has_owner_name', 'Owner Name Present'),
                    ('has_property_address', 'Property Address Present'),
                    ('has_registration_number', 'Registration Number Present'),
                    ('has_survey_number', 'Survey Number Present'),
                    ('has_registration_date', 'Registration Date Present'),
                    ('has_authority_seal', 'Authority Seal / Name Present'),
                    ('has_signatures', 'Signatures Present'),
                ]
                for field_key, label in bool_fields:
                    val = completeness.get(field_key, False)
                    check_rows.append([
                        Paragraph(label, normal_style),
                        Paragraph(
                            f'<font color="{"#2e7d32" if val else "#c62828"}">{"✓ Yes" if val else "✗ No"}</font>',
                            ParagraphStyle('CheckStyle', parent=styles['Normal'], fontSize=8.5, fontName='Helvetica-Bold', alignment=TA_CENTER)
                        )
                    ])
                check_table = Table(check_rows, colWidths=[13.5*cm, 4.0*cm])
                check_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a237e')),
                    ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
                    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8f9fa')]),
                    ('TOPPADDING', (0, 0), (-1, -1), 4),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
                    ('LEFTPADDING', (0, 0), (-1, -1), 5),
                ]))
                story.append(check_table)
                story.append(Spacer(1, 10))

            # ── AI Summary & Findings ────────────────────────────────
            if verification_result.ai_summary:
                story.append(Paragraph("AI Analysis Summary", heading_style))
                story.append(Paragraph(verification_result.ai_summary, normal_style))
                story.append(Spacer(1, 6))

            findings = verification_result.get_findings()
            if findings:
                story.append(Paragraph("Verification Findings", heading_style))
                for i, finding in enumerate(findings, 1):
                    story.append(Paragraph(f"{i}. {finding}", normal_style))
                story.append(Spacer(1, 6))

            # ── Fraud Indicators ─────────────────────────────────────
            fraud_indicators = verification_result.get_fraud_indicators()
            if fraud_indicators:
                story.append(Paragraph("⚠ Fraud Risk Indicators Detected", ParagraphStyle(
                    'FraudHeading', parent=styles['Heading2'],
                    fontSize=11, textColor=colors.HexColor('#c62828'),
                    spaceBefore=10, spaceAfter=4, fontName='Helvetica-Bold'
                )))
                for indicator in fraud_indicators:
                    story.append(Paragraph(
                        f'• <font color="#c62828"><b>{indicator}</b></font>',
                        ParagraphStyle('FraudItem', parent=styles['Normal'],
                                       fontSize=8.5, textColor=colors.HexColor('#c62828'), fontName='Helvetica')
                    ))
                story.append(Spacer(1, 6))

            # ── Recommendations ──────────────────────────────────────
            recommendations = verification_result.get_recommendations()
            if recommendations:
                story.append(Paragraph("Recommendations", heading_style))
                for i, rec in enumerate(recommendations, 1):
                    story.append(Paragraph(f"{i}. {rec}", normal_style))
                story.append(Spacer(1, 10))

            # ── Footer ───────────────────────────────────────────────
            story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#cccccc')))
            story.append(Spacer(1, 4))
            story.append(Paragraph(
                "This report is generated automatically by the AI Property Document Verification System. "
                "It is intended for reference purposes only and does not constitute a legal opinion. "
                "Always verify with the concerned registrar's office.",
                small_style
            ))
            story.append(Paragraph(
                f"Generated on {datetime.utcnow().strftime('%d %B %Y at %H:%M UTC')} | "
                f"Document ID: {document.id} | Verification ID: {verification_result.id} | Report ID: {unique_report_id}",
                ParagraphStyle('FooterID', parent=small_style, alignment=TA_RIGHT)
            ))

            # ── Watermark Callback Generator ─────────────────────────
            def add_watermark(canvas, doc_obj):
                canvas.saveState()
                
                # Check status and set watermark properties
                if status == 'verified':
                    watermark_text = "VERIFIED DOCUMENT"
                    watermark_color = colors.HexColor('#2e7d32')
                elif status in ('rejected', 'mismatch'):
                    watermark_text = "HIGH RISK WARNING"
                    watermark_color = colors.HexColor('#d32f2f')
                else:
                    watermark_text = "UNDER MANUAL REVIEW"
                    watermark_color = colors.HexColor('#ed6c02')
                    
                canvas.setFont('Helvetica-Bold', 48)
                canvas.setFillColor(watermark_color)
                canvas.setFillAlpha(0.06)  # Transparent enough to not obscure text
                
                # Draw angled text in the center
                canvas.translate(290, 420)
                canvas.rotate(45)
                canvas.drawCentredString(0, 0, watermark_text)
                
                canvas.restoreState()

            # Build document with watermark
            doc.build(story, onFirstPage=add_watermark, onLaterPages=add_watermark)
            return report_path

        except ImportError as e:
            logger.error(f"Failed to import reportlab: {str(e)}")
            raise RuntimeError(
                "ReportLab is not installed. Run: pip install reportlab"
            )
        except Exception as e:
            logger.error(f"Report generation error: {str(e)}")
            raise e
