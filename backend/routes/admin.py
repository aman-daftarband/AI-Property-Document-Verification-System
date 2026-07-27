from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.user import User
from models.document import Document
from models.verification_result import VerificationResult
from sqlalchemy import func

admin_bp = Blueprint('admin', __name__)


def require_admin(f):
    from functools import wraps
    @wraps(f)
    def decorated(*args, **kwargs):
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        if not user or user.role not in ('admin',):
            return jsonify({'error': 'Admin access required'}), 403
        return f(*args, **kwargs)
    return decorated


def require_officer(f):
    from functools import wraps
    @wraps(f)
    def decorated(*args, **kwargs):
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        if not user or user.role not in ('admin', 'officer'):
            return jsonify({'error': 'Officer or admin access required'}), 403
        return f(*args, **kwargs)
    return decorated


@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
@require_officer
def get_stats():
    total_users = User.query.count()
    total_documents = Document.query.count()
    pending = Document.query.filter_by(status='pending').count()
    processing = Document.query.filter_by(status='processing').count()
    verified = Document.query.filter_by(status='verified').count()
    rejected = Document.query.filter_by(status='rejected').count()
    needs_review = Document.query.filter_by(status='needs_review').count()

    fraud_alerts = VerificationResult.query.filter(
        VerificationResult.risk_score >= 70
    ).count()

    # Documents per type
    doc_types = db.session.query(
        Document.document_type,
        func.count(Document.id).label('count')
    ).group_by(Document.document_type).all()

    # Recent activity (last 30 days)
    from datetime import datetime, timedelta
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    recent_uploads = Document.query.filter(
        Document.uploaded_at >= thirty_days_ago
    ).count()

    return jsonify({
        'stats': {
            'total_users': total_users,
            'total_documents': total_documents,
            'pending_verifications': pending + processing,
            'verified': verified,
            'rejected': rejected,
            'needs_review': needs_review,
            'fraud_alerts': fraud_alerts,
            'recent_uploads': recent_uploads,
            'document_types': [{'type': t.document_type, 'count': t.count} for t in doc_types]
        }
    }), 200


@admin_bp.route('/users', methods=['GET'])
@jwt_required()
@require_admin
def get_users():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    search = request.args.get('search', '')

    query = User.query
    if search:
        query = query.filter(
            (User.name.ilike(f'%{search}%')) | (User.email.ilike(f'%{search}%'))
        )
    query = query.order_by(User.created_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'users': [u.to_dict() for u in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page
    }), 200


@admin_bp.route('/users/<int:user_id>/role', methods=['PUT'])
@jwt_required()
@require_admin
def update_user_role(user_id):
    data = request.get_json()
    role = data.get('role')
    if role not in ('user', 'officer', 'admin'):
        return jsonify({'error': 'Invalid role'}), 400

    user = User.query.get_or_404(user_id)
    user.role = role
    db.session.commit()
    return jsonify({'message': 'Role updated', 'user': user.to_dict()}), 200


@admin_bp.route('/users/<int:user_id>/toggle', methods=['PUT'])
@jwt_required()
@require_admin
def toggle_user(user_id):
    user = User.query.get_or_404(user_id)
    user.is_active = not user.is_active
    db.session.commit()
    status = 'activated' if user.is_active else 'deactivated'
    return jsonify({'message': f'User {status}', 'user': user.to_dict()}), 200


@admin_bp.route('/documents', methods=['GET'])
@jwt_required()
@require_officer
def get_all_documents():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    status = request.args.get('status', '')

    query = Document.query
    if status:
        query = query.filter_by(status=status)
    query = query.order_by(Document.uploaded_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'documents': [d.to_dict() for d in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page
    }), 200
