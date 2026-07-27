import json
from datetime import datetime
from models import db


class OCRResult(db.Model):
    __tablename__ = 'ocr_results'

    id = db.Column(db.Integer, primary_key=True)
    document_id = db.Column(db.Integer, db.ForeignKey('documents.id'), nullable=False, unique=True)
    raw_text = db.Column(db.Text)
    extracted_json = db.Column(db.Text)  # JSON string of structured fields
    page_count = db.Column(db.Integer, default=1)
    ocr_confidence = db.Column(db.Float, default=0.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __init__(self, document_id, raw_text=None, extracted_json=None, page_count=1, ocr_confidence=0.0):
        self.document_id = document_id
        self.raw_text = raw_text
        self.extracted_json = extracted_json
        self.page_count = page_count
        self.ocr_confidence = ocr_confidence

    def get_extracted_fields(self):
        if self.extracted_json:
            try:
                return json.loads(self.extracted_json)
            except Exception:
                return {}
        return {}

    def set_extracted_fields(self, fields_dict):
        self.extracted_json = json.dumps(fields_dict)

    def to_dict(self):
        return {
            'id': self.id,
            'document_id': self.document_id,
            'raw_text': self.raw_text,
            'extracted_fields': self.get_extracted_fields(),
            'page_count': self.page_count,
            'ocr_confidence': self.ocr_confidence,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
