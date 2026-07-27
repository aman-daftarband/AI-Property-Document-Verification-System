import json
from datetime import datetime
from models import db


class VerificationResult(db.Model):
    __tablename__ = 'verification_results'

    id = db.Column(db.Integer, primary_key=True)
    document_id = db.Column(db.Integer, db.ForeignKey('documents.id'), nullable=False, unique=True)
    confidence_score = db.Column(db.Float, default=0.0)   # 0-100
    risk_score = db.Column(db.Float, default=0.0)          # 0-100 (higher = riskier)
    status = db.Column(db.String(50), default='pending')   # verified, needs_review, rejected
    findings = db.Column(db.Text)                          # JSON list of finding strings
    recommendations = db.Column(db.Text)                   # JSON list of recommendation strings
    completeness_check = db.Column(db.Text)                # JSON
    consistency_check = db.Column(db.Text)                 # JSON
    fraud_indicators = db.Column(db.Text)                  # JSON
    ai_summary = db.Column(db.Text)
    verified_by = db.Column(db.String(100), default='AI')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __init__(self, document_id, confidence_score=0.0, risk_score=0.0, status='pending', findings=None, recommendations=None, completeness_check=None, consistency_check=None, fraud_indicators=None, ai_summary=None, verified_by='AI'):
        self.document_id = document_id
        self.confidence_score = confidence_score
        self.risk_score = risk_score
        self.status = status
        self.findings = findings
        self.recommendations = recommendations
        self.completeness_check = completeness_check
        self.consistency_check = consistency_check
        self.fraud_indicators = fraud_indicators
        self.ai_summary = ai_summary
        self.verified_by = verified_by

    def get_findings(self):
        if self.findings:
            try:
                return json.loads(self.findings)
            except Exception:
                return []
        return []

    def get_recommendations(self):
        if self.recommendations:
            try:
                return json.loads(self.recommendations)
            except Exception:
                return []
        return []

    def get_completeness_check(self):
        if self.completeness_check:
            try:
                return json.loads(self.completeness_check)
            except Exception:
                return {}
        return {}

    def get_consistency_check(self):
        if self.consistency_check:
            try:
                return json.loads(self.consistency_check)
            except Exception:
                return {}
        return {}

    def get_fraud_indicators(self):
        if self.fraud_indicators:
            try:
                return json.loads(self.fraud_indicators)
            except Exception:
                return []
        return []

    def to_dict(self):
        return {
            'id': self.id,
            'document_id': self.document_id,
            'confidence_score': self.confidence_score,
            'risk_score': self.risk_score,
            'status': self.status,
            'findings': self.get_findings(),
            'recommendations': self.get_recommendations(),
            'completeness_check': self.get_completeness_check(),
            'consistency_check': self.get_consistency_check(),
            'fraud_indicators': self.get_fraud_indicators(),
            'ai_summary': self.ai_summary,
            'verified_by': self.verified_by,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
