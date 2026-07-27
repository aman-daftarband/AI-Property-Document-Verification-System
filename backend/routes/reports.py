import os
from flask import Blueprint, jsonify, send_file, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import User
from models.document import Document
from services.report_service import ReportService

reports_bp = Blueprint('reports', __name__)


@reports_bp.route('/<int:document_id>', methods=['GET'])
@jwt_required()
def get_report(document_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    doc = Document.query.get_or_404(document_id)

    if user.role not in ('admin', 'officer') and doc.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403

    if not doc.verification_result:
        return jsonify({'error': 'No verification result available'}), 404

    return jsonify({
        'report': {
            'document': doc.to_dict(),
            'ocr_result': doc.ocr_result.to_dict() if doc.ocr_result else None,
            'verification_result': doc.verification_result.to_dict()
        }
    }), 200


@reports_bp.route('/download/<int:document_id>', methods=['GET'])
@jwt_required()
def download_report(document_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    doc = Document.query.get_or_404(document_id)

    if user.role not in ('admin', 'officer') and doc.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403

    if not doc.verification_result:
        return jsonify({'error': 'No verification result available'}), 404

    try:
        report_service = ReportService()
        report_path = report_service.generate_pdf(
            document=doc,
            ocr_result=doc.ocr_result,
            verification_result=doc.verification_result,
            user=user
        )
        return send_file(
            report_path,
            as_attachment=True,
            download_name=f"verification_report_{document_id}.pdf",
            mimetype='application/pdf'
        )
    except Exception as e:
        return jsonify({'error': f'Report generation failed: {str(e)}'}), 500
