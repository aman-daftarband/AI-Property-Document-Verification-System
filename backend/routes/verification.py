import json
import time
import os
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.user import User
from models.document import Document
from models.verification_result import VerificationResult
from models.verification_history import VerificationHistory
from models.property_registry import PropertyRegistry
from models.system_metrics import SystemMetrics
from services.ai_service import AIService
from services.confidence_scorer import calculate_confidence
from sqlalchemy import func

verification_bp = Blueprint('verification', __name__)


@verification_bp.route('/<int:document_id>', methods=['POST'])
@jwt_required()
def verify_document(document_id):
    start_time = time.time()
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    doc = Document.query.get_or_404(document_id)

    if user.role not in ('admin', 'officer') and doc.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403

    if not doc.ocr_result:
        return jsonify({'error': 'OCR extraction must be performed first'}), 400

    doc.status = 'processing'
    db.session.commit()

    try:
        # 1. Lookup document in official Property Registry
        extracted_fields = doc.ocr_result.get_extracted_fields()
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

        # 2. Compute Fuzzy Confidence Score and Risk Level
        scores = calculate_confidence(extracted_fields, registry_dict)

        # 3. Call AI Service for Verification Analysis
        ai_service = AIService()
        result = ai_service.verify(
            raw_text=doc.ocr_result.raw_text,
            extracted_fields=extracted_fields,
            document_type=doc.document_type,
            registry_record=registry_dict,
            scores=scores
        )

        # Remove old verification result if exists
        if doc.verification_result:
            db.session.delete(doc.verification_result)
            db.session.flush()

        # Update processing time on document
        processing_time_ms = int((time.time() - start_time) * 1000)
        doc.processing_time_ms = processing_time_ms

        # 4. Save main VerificationResult
        vr = VerificationResult(
            document_id=document_id,
            confidence_score=result.get('confidence_score', scores['confidence_score']),
            risk_score=result.get('risk_score', 100.0 - scores['confidence_score']),
            status=result.get('status', 'needs_review').lower(),
            ai_summary=result.get('summary', ''),
            verified_by='Groq AI & Fuzzy Matching' if os.environ.get('GROQ_API_KEY') else 'Fuzzy Matching Engine'
        )
        vr.findings = json.dumps(result.get('findings', []))
        vr.recommendations = json.dumps(result.get('recommendations', []))
        vr.completeness_check = json.dumps(result.get('completeness_check', {}))
        vr.consistency_check = json.dumps(result.get('consistency_check', {}))
        vr.fraud_indicators = json.dumps(result.get('fraud_indicators', []))

        # Update document status matching verification status
        doc.status = vr.status
        db.session.add(vr)
        db.session.commit()

        # 5. Log in VerificationHistory
        vh = VerificationHistory(
            document_id=doc.id,
            user_id=user_id,
            confidence=vr.confidence_score,
            risk_level=scores['risk_level'],
            field_scores=scores['field_scores'],
            ocr_accuracy=scores['ocr_accuracy'],
            status=scores['status']
        )
        db.session.add(vh)
        db.session.commit()

        # 6. Aggregated System Metrics update
        total_verified = VerificationHistory.query.count()
        total_high_risk = VerificationHistory.query.filter_by(risk_level='HIGH').count()
        avg_confidence = db.session.query(func.avg(VerificationHistory.confidence)).scalar() or 0.0
        avg_processing = db.session.query(func.avg(Document.processing_time_ms)).scalar() or 0.0

        metrics = SystemMetrics(
            total_verified=total_verified,
            total_high_risk=total_high_risk,
            avg_confidence=float(avg_confidence),
            avg_processing_ms=int(avg_processing)
        )
        db.session.add(metrics)
        db.session.commit()

        return jsonify({
            'message': 'Verification complete',
            'verification_result': vr.to_dict(),
            'history_entry': vh.to_dict()
        }), 200

    except Exception as e:
        doc.status = 'extracted'
        db.session.commit()
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Verification failed: {str(e)}'}), 500


@verification_bp.route('/result/<int:document_id>', methods=['GET'])
@jwt_required()
def get_verification_result(document_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    doc = Document.query.get_or_404(document_id)

    if user.role not in ('admin', 'officer') and doc.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403

    if not doc.verification_result:
        return jsonify({'error': 'Verification not yet performed'}), 404

    return jsonify({'verification_result': doc.verification_result.to_dict()}), 200


@verification_bp.route('/history', methods=['GET'])
@jwt_required()
def get_verification_history():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    risk_level = request.args.get('risk_level', '')
    status = request.args.get('status', '')

    query = VerificationHistory.query
    if user.role not in ('admin', 'officer'):
        query = query.filter_by(user_id=user_id)

    if risk_level:
        query = query.filter_by(risk_level=risk_level)
    if status:
        query = query.filter_by(status=status)

    query = query.order_by(VerificationHistory.verified_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'history': [item.to_dict() for item in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page
    }), 200


@verification_bp.route('/history/<int:history_id>', methods=['GET'])
@jwt_required()
def get_history_detail(history_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    vh = VerificationHistory.query.get_or_404(history_id)

    if user.role not in ('admin', 'officer') and vh.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403

    return jsonify({'history_detail': vh.to_dict()}), 200


@verification_bp.route('/dashboard/stats', methods=['GET'])
@jwt_required()
def get_dashboard_stats():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    # Query history
    query = VerificationHistory.query
    if user.role not in ('admin', 'officer'):
        query = query.filter_by(user_id=user_id)
        
    total = query.count()
    low_risk = query.filter_by(risk_level='LOW').count()
    med_risk = query.filter_by(risk_level='MEDIUM').count()
    high_risk = query.filter_by(risk_level='HIGH').count()
    
    avg_conf = db.session.query(func.avg(VerificationHistory.confidence)).filter(
        VerificationHistory.user_id == user_id if user.role not in ('admin', 'officer') else True
    ).scalar() or 0.0
    
    avg_proc = db.session.query(func.avg(Document.processing_time_ms)).join(
        VerificationHistory, VerificationHistory.document_id == Document.id
    ).filter(
        VerificationHistory.user_id == user_id if user.role not in ('admin', 'officer') else True
    ).scalar() or 0.0
    
    # Trend over time (last 7 days)
    from datetime import datetime, timedelta
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    recent_verifications = query.filter(VerificationHistory.verified_at >= seven_days_ago).all()
    
    trend_dict = {}
    for i in range(7):
        date_str = (datetime.utcnow() - timedelta(days=i)).strftime('%Y-%m-%d')
        trend_dict[date_str] = {'date': date_str, 'total': 0, 'low': 0, 'medium': 0, 'high': 0}
        
    for vh in recent_verifications:
        date_str = vh.verified_at.strftime('%Y-%m-%d')
        if date_str in trend_dict:
            trend_dict[date_str]['total'] += 1
            if vh.risk_level == 'LOW':
                trend_dict[date_str]['low'] += 1
            elif vh.risk_level == 'MEDIUM':
                trend_dict[date_str]['medium'] += 1
            elif vh.risk_level == 'HIGH':
                trend_dict[date_str]['high'] += 1
                
    trend_data = sorted(list(trend_dict.values()), key=lambda x: x['date'])
    
    risk_distribution = [
        {'name': 'Low Risk', 'value': low_risk, 'color': '#2e7d32'},
        {'name': 'Medium Risk', 'value': med_risk, 'color': '#ed6c02'},
        {'name': 'High Risk', 'value': high_risk, 'color': '#d32f2f'}
    ]
    
    recent_items = query.order_by(VerificationHistory.verified_at.desc()).limit(5).all()
    
    return jsonify({
        'total_verified': total,
        'low_risk_count': low_risk,
        'med_risk_count': med_risk,
        'high_risk_count': high_risk,
        'avg_confidence': round(float(avg_conf), 1),
        'avg_processing_time': round(float(avg_proc), 0),
        'trend': trend_data,
        'risk_distribution': risk_distribution,
        'recent_verifications': [item.to_dict() for item in recent_items]
    }), 200
