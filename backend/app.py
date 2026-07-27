import os
import sys

# Ensure current directory is in Python path
sys.path.insert(0, os.path.dirname(__file__))

from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import config
from models import db
from models.user import User
from models.document import Document
from models.ocr_result import OCRResult
from models.verification_result import VerificationResult
from models.verification_history import VerificationHistory
from models.system_metrics import SystemMetrics
from models.property_registry import PropertyRegistry

from routes.auth import auth_bp
from routes.documents import documents_bp
from routes.ocr import ocr_bp
from routes.verification import verification_bp
from routes.reports import reports_bp
from routes.admin import admin_bp


def create_app(config_name='default'):
    app = Flask(__name__)
    app.config.from_object(config[config_name])

    # Extensions
    CORS(app, resources={r"/api/*": {"origins": app.config.get('CORS_ORIGINS', '*')}},
         supports_credentials=True)
    db.init_app(app)
    JWTManager(app)

    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(documents_bp, url_prefix='/api/documents')
    app.register_blueprint(ocr_bp, url_prefix='/api/ocr')
    app.register_blueprint(verification_bp, url_prefix='/api/verify')
    app.register_blueprint(reports_bp, url_prefix='/api/reports')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')

    # Create upload folder
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    @app.route('/api/health')
    def health():
        return jsonify({'status': 'ok', 'message': 'AI Property Document Verification API is running'}), 200

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({'error': 'Resource not found'}), 404

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({'error': 'Internal server error'}), 500

    @app.errorhandler(413)
    def file_too_large(e):
        return jsonify({'error': 'File too large. Maximum size is 50MB'}), 413

    return app


def seed_admin():
    """Create default admin user if no users exist."""
    with app.app_context():
        if User.query.count() == 0:
            admin = User()
            admin.name = 'System Administrator'
            admin.email = 'admin@propdoc.gov.in'
            admin.role = 'admin'
            admin.set_password('Admin@123')
            db.session.add(admin)

            officer = User()
            officer.name = 'Verification Officer'
            officer.email = 'officer@propdoc.gov.in'
            officer.role = 'officer'
            officer.set_password('Officer@123')
            db.session.add(officer)
            db.session.commit()
            print("✓ Default admin and officer accounts created")
            print("  Admin:   admin@propdoc.gov.in / Admin@123")
            print("  Officer: officer@propdoc.gov.in / Officer@123")

        if PropertyRegistry.query.count() == 0:
            records = [
                PropertyRegistry(
                    registration_number="REG/KA/BLR/2026/8849",
                    survey_number="BLR-S-345/A",
                    owner_name="Rajesh Kumar",
                    property_address="Flat 402, Sunshine Residency, Indiranagar, Bangalore, Karnataka - 560038",
                    registration_date="12/03/2026",
                    property_area="1250 sq.ft",
                    authority_name="Sub-Registrar Office Indiranagar"
                ),
                PropertyRegistry(
                    registration_number="REG/DL/ND/2025/1102",
                    survey_number="ND-S-88/9A",
                    owner_name="Amit Sharma",
                    property_address="H-15, Green Park Main, New Delhi - 110016",
                    registration_date="24/09/2025",
                    property_area="2400 sq.ft",
                    authority_name="Registrar Office South Delhi"
                ),
                PropertyRegistry(
                    registration_number="REG/MH/MUM/2026/4561",
                    survey_number="MUM-S-909",
                    owner_name="Priya Patel",
                    property_address="B-1202, Sea Breeze Apartments, Bandra West, Mumbai, Maharashtra - 400050",
                    registration_date="05/01/2026",
                    property_area="950 sq.ft",
                    authority_name="Sub-Registrar Office Bandra"
                )
            ]
            for record in records:
                db.session.add(record)
            db.session.commit()
            print("✓ Seed property registry records created")


if __name__ == '__main__':
    env = os.environ.get('FLASK_ENV', 'development')
    app = create_app(env)

    with app.app_context():
        db.create_all()
        print("✓ Database tables created")

    seed_admin()

    print("\n🏛  AI Property Document Verification System")
    print("=" * 50)
    print("  API running at: http://localhost:5000")
    print("  Health check:   http://localhost:5000/api/health")
    print("=" * 50)

    app.run(
        host='0.0.0.0',
        port=5000,
        debug=os.environ.get('FLASK_DEBUG', '1') == '1'
    )
