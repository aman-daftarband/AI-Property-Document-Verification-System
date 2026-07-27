from datetime import datetime
from models import db


class PropertyRegistry(db.Model):
    __tablename__ = 'property_registry'

    id = db.Column(db.Integer, primary_key=True)
    registration_number = db.Column(db.String(100), unique=True, nullable=False)
    survey_number = db.Column(db.String(100), nullable=False)
    owner_name = db.Column(db.String(255), nullable=False)
    property_address = db.Column(db.Text, nullable=False)
    registration_date = db.Column(db.String(100), nullable=False)  # stored as string for regex matching
    property_area = db.Column(db.String(100), nullable=True)
    authority_name = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __init__(self, registration_number, survey_number, owner_name, property_address, registration_date, property_area=None, authority_name=None):
        self.registration_number = registration_number
        self.survey_number = survey_number
        self.owner_name = owner_name
        self.property_address = property_address
        self.registration_date = registration_date
        self.property_area = property_area
        self.authority_name = authority_name

    def to_dict(self):
        return {
            'id': self.id,
            'registration_number': self.registration_number,
            'survey_number': self.survey_number,
            'owner_name': self.owner_name,
            'property_address': self.property_address,
            'registration_date': self.registration_date,
            'property_area': self.property_area,
            'authority_name': self.authority_name
        }
