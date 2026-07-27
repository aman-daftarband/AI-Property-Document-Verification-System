from datetime import datetime
from models import db


class Document(db.Model):
    __tablename__ = 'documents'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    document_name = db.Column(db.String(255), nullable=False)
    document_type = db.Column(db.String(100), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    file_size = db.Column(db.Integer, default=0)
    mime_type = db.Column(db.String(100))
    status = db.Column(db.String(50), default='pending')  # pending, processing, verified, rejected
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    file_hash = db.Column(db.String(64), nullable=True)  # duplicate detection
    processing_time_ms = db.Column(db.Integer, default=0)

    ocr_result = db.relationship('OCRResult', backref='document', uselist=False, lazy=True)
    verification_result = db.relationship('VerificationResult', backref='document', uselist=False, lazy=True)

    def __init__(self, user_id, document_name, document_type, file_path, file_size=0, mime_type=None, status='pending', file_hash=None, processing_time_ms=0):
        self.user_id = user_id
        self.document_name = document_name
        self.document_type = document_type
        self.file_path = file_path
        self.file_size = file_size
        self.mime_type = mime_type
        self.status = status
        self.file_hash = file_hash
        self.processing_time_ms = processing_time_ms

    DOCUMENT_TYPES = [
        'Sale Deed',
        'Title Deed',
        'Encumbrance Certificate',
        'Tax Receipt',
        'Khata Certificate',
        'Property Registration Document',
        'Land Ownership Certificate'
    ]

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'document_name': self.document_name,
            'document_type': self.document_type,
            'file_path': self.file_path,
            'file_size': self.file_size,
            'mime_type': self.mime_type,
            'status': self.status,
            'file_hash': self.file_hash,
            'processing_time_ms': self.processing_time_ms,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'has_ocr': self.ocr_result is not None,
            'has_verification': self.verification_result is not None
        }
