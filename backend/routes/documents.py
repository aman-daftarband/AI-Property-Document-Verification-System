import os
from flask import Blueprint, request, jsonify, current_app, send_from_directory
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from models import db
from models.user import User
from models.document import Document

documents_bp = Blueprint('documents', __name__)

ALLOWED_EXTENSIONS = {'pdf', 'jpg', 'jpeg', 'png'}


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def get_mime_type(filename):
    ext = filename.rsplit('.', 1)[1].lower()
    mime_map = {
        'pdf': 'application/pdf',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png'
    }
    return mime_map.get(ext, 'application/octet-stream')


@documents_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_document():
    user_id = int(get_jwt_identity())

    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']
    document_type = request.form.get('document_type', 'Unknown')

    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not allowed_file(file.filename):
        return jsonify({'error': 'File type not allowed. Use PDF, JPG, or PNG'}), 400

    filename = secure_filename(file.filename)
    upload_folder = current_app.config['UPLOAD_FOLDER']
    os.makedirs(upload_folder, exist_ok=True)

    # 1. Compute SHA-256 hash for duplicate check
    import hashlib
    sha256_hash = hashlib.sha256()
    file.seek(0)
    file_bytes = file.read()
    sha256_hash.update(file_bytes)
    file_hash = sha256_hash.hexdigest()
    file.seek(0)  # Reset pointer to allow saving

    # 2. Duplicate detection
    duplicate = Document.query.filter_by(user_id=user_id, file_hash=file_hash).first()
    if duplicate:
        return jsonify({
            'error': 'Duplicate document detected. This exact file has already been uploaded.',
            'document': duplicate.to_dict()
        }), 400

    # Create user-specific subfolder
    user_folder = os.path.join(upload_folder, str(user_id))
    os.makedirs(user_folder, exist_ok=True)

    # Unique filename with timestamp
    import time
    base, ext = os.path.splitext(filename)
    unique_filename = f"{base}_{int(time.time())}{ext}"
    file_path = os.path.join(user_folder, unique_filename)
    file.save(file_path)

    file_size = os.path.getsize(file_path)

    doc = Document(
        user_id=user_id,
        document_name=file.filename,
        document_type=document_type,
        file_path=file_path,
        file_size=file_size,
        mime_type=get_mime_type(file.filename),
        status='pending',
        file_hash=file_hash
    )
    db.session.add(doc)
    db.session.commit()

    return jsonify({
        'message': 'Document uploaded successfully',
        'document': doc.to_dict()
    }), 201


@documents_bp.route('/', methods=['GET'])
@jwt_required()
def get_documents():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    search = request.args.get('search', '')
    doc_type = request.args.get('type', '')
    status = request.args.get('status', '')

    if user.role in ('admin', 'officer'):
        query = Document.query
    else:
        query = Document.query.filter_by(user_id=user_id)

    if search:
        query = query.filter(Document.document_name.ilike(f'%{search}%'))
    if doc_type:
        query = query.filter_by(document_type=doc_type)
    if status:
        query = query.filter_by(status=status)

    query = query.order_by(Document.uploaded_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'documents': [d.to_dict() for d in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page,
        'per_page': per_page
    }), 200


@documents_bp.route('/<int:doc_id>', methods=['GET'])
@jwt_required()
def get_document(doc_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    doc = Document.query.get_or_404(doc_id)

    if user.role not in ('admin', 'officer') and doc.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403

    result = doc.to_dict()
    if doc.ocr_result:
        result['ocr_result'] = doc.ocr_result.to_dict()
    if doc.verification_result:
        result['verification_result'] = doc.verification_result.to_dict()

    return jsonify({'document': result}), 200


@documents_bp.route('/<int:doc_id>', methods=['DELETE'])
@jwt_required()
def delete_document(doc_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    doc = Document.query.get_or_404(doc_id)

    if user.role not in ('admin',) and doc.user_id != user_id:
        return jsonify({'error': 'Access denied'}), 403

    # Delete physical file
    if os.path.exists(doc.file_path):
        os.remove(doc.file_path)

    db.session.delete(doc)
    db.session.commit()
    return jsonify({'message': 'Document deleted successfully'}), 200


@documents_bp.route('/types', methods=['GET'])
@jwt_required()
def get_document_types():
    return jsonify({'types': Document.DOCUMENT_TYPES}), 200
