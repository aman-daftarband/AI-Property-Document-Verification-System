from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.user import User
from models.document import Document
from models.ocr_result import OCRResult
from services.ocr_service import OCRService

ocr_bp = Blueprint('ocr', __name__)


@ocr_bp.route('/extract/<int:document_id>', methods=['POST'])
@jwt_required()
def extract_text(document_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    doc = Document.query.get_or_404(document_id)

    if user.role not in ('admin', 'officer') and doc.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403

    # Check if OCR already done
    if doc.ocr_result:
        return jsonify({
            'message': 'OCR already extracted',
            'ocr_result': doc.ocr_result.to_dict()
        }), 200

    doc.status = 'processing'
    db.session.commit()

    try:
        ocr_service = OCRService()
        result = ocr_service.extract(doc.file_path, doc.mime_type)

        ocr_result = OCRResult(
            document_id=document_id,
            raw_text=result.get('raw_text', ''),
            page_count=result.get('page_count', 1),
            ocr_confidence=result.get('confidence', 0.0)
        )
        ocr_result.set_extracted_fields(result.get('extracted_fields', {}))

        doc.status = 'extracted'
        db.session.add(ocr_result)
        db.session.commit()

        return jsonify({
            'message': 'Text extraction successful',
            'ocr_result': ocr_result.to_dict()
        }), 200

    except Exception as e:
        doc.status = 'pending'
        db.session.commit()
        return jsonify({'error': f'OCR extraction failed: {str(e)}'}), 500


@ocr_bp.route('/result/<int:document_id>', methods=['GET'])
@jwt_required()
def get_ocr_result(document_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    doc = Document.query.get_or_404(document_id)

    if user.role not in ('admin', 'officer') and doc.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403

    if not doc.ocr_result:
        return jsonify({'error': 'OCR not yet performed'}), 404

    return jsonify({'ocr_result': doc.ocr_result.to_dict()}), 200
