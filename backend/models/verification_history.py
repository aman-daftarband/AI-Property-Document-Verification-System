import json
from datetime import datetime
from models import db


class VerificationHistory(db.Model):
    __tablename__ = 'verification_history'

    id = db.Column(db.Integer, primary_key=True)
    document_id = db.Column(db.Integer, db.ForeignKey('documents.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    verified_at = db.Column(db.DateTime, default=datetime.utcnow)
    confidence = db.Column(db.Float, nullable=False)  # 0.0 to 100.0
    risk_level = db.Column(db.Enum('LOW', 'MEDIUM', 'HIGH', name='risk_levels'), nullable=False)
    field_scores = db.Column(db.JSON, nullable=False)  # dict of field matches
    ocr_accuracy = db.Column(db.Float, nullable=True)  # % of fields extracted successfully
    status = db.Column(db.Enum('VERIFIED', 'MISMATCH', 'PENDING', name='verification_statuses'), nullable=False)

    # Relationships
    document = db.relationship('Document', backref=db.backref('histories', lazy=True))
    user = db.relationship('User', backref=db.backref('histories', lazy=True))

    def __init__(self, document_id, user_id, confidence, risk_level, field_scores, ocr_accuracy=None, status='PENDING'):
        self.document_id = document_id
        self.user_id = user_id
        self.confidence = confidence
        self.risk_level = risk_level
        self.field_scores = field_scores
        self.ocr_accuracy = ocr_accuracy
        self.status = status

    def to_dict(self):
        return {
            'id': self.id,
            'document_id': self.document_id,
            'document_name': self.document.document_name if self.document else None,
            'document_type': self.document.document_type if self.document else None,
            'user_id': self.user_id,
            'username': self.user.name if self.user else None,
            'verified_at': self.verified_at.isoformat() if self.verified_at else None,
            'confidence': self.confidence,
            'risk_level': self.risk_level,
            'field_scores': self.field_scores if isinstance(self.field_scores, dict) else json.loads(self.field_scores or '{}'),
            'ocr_accuracy': self.ocr_accuracy,
            'status': self.status
        }
