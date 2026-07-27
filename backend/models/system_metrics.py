from datetime import datetime
from models import db


class SystemMetrics(db.Model):
    __tablename__ = 'system_metrics'

    id = db.Column(db.Integer, primary_key=True)
    recorded_at = db.Column(db.DateTime, default=datetime.utcnow)
    total_verified = db.Column(db.Integer, default=0)
    total_high_risk = db.Column(db.Integer, default=0)
    avg_confidence = db.Column(db.Float, default=0.0)
    avg_processing_ms = db.Column(db.Integer, default=0)

    def __init__(self, total_verified=0, total_high_risk=0, avg_confidence=0.0, avg_processing_ms=0):
        self.total_verified = total_verified
        self.total_high_risk = total_high_risk
        self.avg_confidence = avg_confidence
        self.avg_processing_ms = avg_processing_ms

    def to_dict(self):
        return {
            'id': self.id,
            'recorded_at': self.recorded_at.isoformat() if self.recorded_at else None,
            'total_verified': self.total_verified,
            'total_high_risk': self.total_high_risk,
            'avg_confidence': self.avg_confidence,
            'avg_processing_ms': self.avg_processing_ms
        }
