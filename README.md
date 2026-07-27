# 🏛 AI Property Document Verification System

<div align="center">

**A full-stack AI-powered platform for automated property document verification using OCR, Groq LLM AI analysis, fraud detection, and role-based access control.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11+-blue.svg)](https://www.python.org/downloads/)
[![Node.js 18+](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![React 19+](https://img.shields.io/badge/React-19+-61dafb.svg)](https://react.dev/)
[![Flask 3.0+](https://img.shields.io/badge/Flask-3.0+-black.svg)](https://flask.palletsprojects.com/)

[Features](#-features) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [API Docs](#-api-documentation) • [Contributing](#-contributing)

</div>

---

## 📋 Table of Contents

- [Features](#-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Backend Setup](#-backend-setup)
- [Frontend Setup](#-frontend-setup)
- [Android Mobile App](#-android-mobile-app)
- [Environment Configuration](#-environment-configuration)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [AI Configuration](#-ai-configuration)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### Core Capabilities
- 📄 **Multi-Format Document Upload** — PDF, JPG, PNG (up to 50MB)
- 🔍 **Advanced OCR Processing** — Extract text from PDFs and scanned images using Tesseract, pdfplumber, and PyPDF2
- 🤖 **AI-Powered Verification** — Groq LLM (LLaMA 3 70B) analysis for document completeness, consistency, and fraud detection
- 📊 **Intelligent Scoring** — Dual scoring system: Confidence Score + Fraud Risk Score
- 📑 **Professional Reports** — Generate and download PDF verification reports with detailed findings
- 📱 **Mobile Support** — Android native application for on-the-go document verification

### User Management & Security
- 👤 **Role-Based Access Control** — Three-tier system: Regular User, Verification Officer, Admin
- 🔐 **JWT Authentication** — Secure token-based authentication with access + refresh token pattern
- 🛡️ **Password Security** — Industry-standard password hashing with Werkzeug
- 🔒 **CORS Protection** — Configured for secure cross-origin requests

### Administrative Features
- 📈 **Admin Dashboard** — Real-time statistics, charts (Recharts), and system metrics
- 👥 **User Management** — Create, update, and manage user roles and permissions
- 📊 **Document Analytics** — Track verification history and document statistics
- 📋 **Audit Logs** — Verification history tracking for compliance

### Document Types Supported
- Sale Deed
- Title Deed
- Encumbrance Certificate
- Tax Receipt
- Khata Certificate
- Property Registration Document
- Land Ownership Certificate

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Layer                           │
├─────────────────────────────────────────────────────────────┤
│  React 19 + Vite      │    Material UI v5      │ Recharts  │
│  React Router DOM     │    React Hook Form     │ Axios     │
└────────────┬──────────────────────────────────────┬─────────┘
             │                                      │
             └──────────────┬───────────────────────┘
                            │ REST API (JSON)
        ┌───────────────────┴───────────────────┐
        │                                       │
┌───────▼────────────────────────────┐    ┌─────▼──────────────────┐
│      Backend API Layer             │    │  Android Mobile App    │
├───────────────────────────────────┤    ├───────────────────────┤
│ Flask 3.0                         │    │ Kotlin / Android SDK  │
│ Flask-JWT-Extended                │    │ (Native Implementation)
│ Flask-CORS / SQLAlchemy           │    └──────────┬────────────┘
└───┬────────────────────────┬───────┘             │
    │                        │                     │
┌───▼────────────┐  ┌────────▼──────────┐         │
│ Service Layer  │  │ Route Handlers    │         │
├────────────────┤  ├───────────────────┤         │
│ OCR Service    │  │ /auth             │         │
│ AI Service     │  │ /documents        │         │
│ Report Service │  │ /ocr              │         │
│ Preprocessing  │  │ /verify           │         │
│ Confidence     │  │ /reports          │         │
│  Scorer        │  │ /admin            │         │
└────────┬───────┘  └──────┬────────────┘         │
         │                 │                      │
    ┌────▼─────────────────▼──────────────────────┤
    │         SQLite Database (SQLAlchemy ORM)    │
    ├─────────────────────────────────────────────┤
    │ Users │ Documents │ OCR Results             │
    │ Verification Results │ Verification History │
    │ System Metrics │ Property Registry          │
    └─────────────────────────────────────────────┘
         │
    ┌────▼──────────────────────┐
    │ External Services         │
    ├────────────────────────────┤
    │ Groq API (LLaMA 3 70B)     │
    │ Tesseract OCR Engine       │
    │ pdfplumber Library         │
    └────────────────────────────┘
```

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19, Vite | Fast, modular UI development |
| | Material UI v5, Emotion | Professional component library |
| | React Router DOM v7 | Client-side routing |
| | Axios v1.17 | HTTP client with interceptors |
| | Recharts v3.8 | Data visualization & charts |
| | React Hook Form v7 | Form state management |
| | Notistack v3 | Toast notifications |
| **Backend** | Flask v3.0 | Web framework |
| | Flask-JWT-Extended v4.6 | JWT authentication |
| | Flask-SQLAlchemy v3.1 | ORM & database management |
| | SQLAlchemy v2.0 | SQL toolkit |
| | Flask-CORS v4.0 | Cross-origin requests |
| | Werkzeug v3.0 | WSGI utilities |
| **OCR & Document Processing** | Tesseract 5.x | OCR engine for images |
| | pdfplumber v0.11 | PDF text extraction |
| | PyPDF2 v3.0 | PDF manipulation |
| | Pillow v10.0 | Image processing |
| | OpenCV v4.8 | Computer vision tasks |
| **AI & Analysis** | Groq API v0.30 | LLaMA 3 70B LLM access |
| | FuzzyWuzzy v0.18 | Fuzzy string matching |
| **Reporting** | ReportLab v4.0 | PDF generation |
| **Database** | SQLite 3 | Relational database |
| **Deployment** | Gunicorn v21.0 | WSGI HTTP server |
| **Android** | Kotlin | Native Android development |
| | Gradle | Build automation |
| | Android SDK 34 | Latest platform features |
| **Environment** | python-dotenv v1.0 | Environment variable management |

---

## 📁 Project Structure

```
AI Property Document Verification System/
│
├── README.md                           # This file
├── .gitignore
│
├── backend/                            # Flask Backend API
│   ├── app.py                          # Flask app factory & initialization
│   ├── config.py                       # Environment configuration
│   ├── .env                            # Environment variables (not in repo)
│   ├── .env.example                    # Environment template
│   ├── requirements.txt                # Python dependencies
│   ├── Procfile                        # Heroku/production deployment
│   ├── gunicorn.conf.py                # Gunicorn configuration
│   │
│   ├── models/                         # SQLAlchemy ORM models
│   │   ├── __init__.py                 # Database initialization
│   │   ├── user.py                     # User model with roles
│   │   ├── document.py                 # Document metadata
│   │   ├── ocr_result.py               # OCR extraction results
│   │   ├── verification_result.py      # AI verification scores
│   │   ├── verification_history.py     # Audit log for verifications
│   │   ├── system_metrics.py           # System performance tracking
│   │   └── property_registry.py        # Property registry data
│   │
│   ├── routes/                         # API route blueprints
│   │   ├── __init__.py
│   │   ├── auth.py                     # /api/auth/* - Authentication
│   │   ├── documents.py                # /api/documents/* - Document CRUD
│   │   ├── ocr.py                      # /api/ocr/* - OCR operations
│   │   ├── verification.py             # /api/verify/* - AI verification
│   │   ├── reports.py                  # /api/reports/* - Report generation
│   │   └── admin.py                    # /api/admin/* - Admin operations
│   │
│   ├── services/                       # Business logic & external integrations
│   │   ├── __init__.py
│   │   ├── ocr_service.py              # Tesseract + pdfplumber integration
│   │   ├── ai_service.py               # Groq LLM integration & analysis
│   │   ├── confidence_scorer.py        # Confidence scoring algorithm
│   │   ├── preprocessing.py            # Image preprocessing utilities
│   │   ├── report_service.py           # PDF report generation
│   │
│   ├── scripts/                        # Utility scripts
│   │   ├── evaluate.py                 # Model evaluation & testing
│   │
│   ├── data/                           # Data files
│   │   └── ground_truth.json           # Sample test data
│   │
│   ├── uploads/                        # Uploaded files (runtime)
│   │   └── {document_id}/              # Organized by document ID
│   │
│   ├── instance/                       # Instance-specific files
│   └── build/                          # Build artifacts
│
├── frontend/                           # React + Vite Frontend
│   ├── index.html                      # HTML entry point
│   ├── package.json                    # NPM dependencies & scripts
│   ├── package-lock.json
│   ├── vite.config.js                  # Vite configuration
│   ├── eslint.config.js                # ESLint configuration
│   ├── .env                            # Frontend env vars (not in repo)
│   ├── .env.example                    # Environment template
│   │
│   ├── public/                         # Static assets
│   │
│   └── src/
│       ├── main.jsx                    # React app entry point
│       ├── App.jsx                     # Main router & layout
│       ├── App.css                     # Global styles
│       ├── index.css                   # Base styles
│       │
│       ├── api/                        # API client & services
│       │   ├── axios.js                # Axios instance + JWT interceptors
│       │   └── services.js             # API endpoint functions
│       │
│       ├── context/                    # React Context for state
│       │   └── AuthContext.jsx         # Authentication state & hooks
│       │
│       ├── components/                 # Reusable React components
│       │   ├── Layout.jsx              # Main layout wrapper
│       │   ├── Navbar.jsx              # Navigation bar
│       │   ├── Sidebar.jsx             # Side navigation
│       │   ├── ProtectedRoute.jsx      # Route guard for auth
│       │   ├── DocumentCard.jsx        # Document display component
│       │   └── StatusBadge.jsx         # Verification status display
│       │
│       ├── pages/                      # Page components
│       │   ├── Login.jsx               # Login page
│       │   ├── Register.jsx            # User registration
│       │   ├── Dashboard.jsx           # User dashboard
│       │   ├── UploadDocument.jsx      # Document upload
│       │   ├── DocumentList.jsx        # Paginated document list
│       │   ├── DocumentDetail.jsx      # Document detail view
│       │   ├── VerificationResult.jsx  # Verification results display
│       │   ├── ReportView.jsx          # Verification report view
│       │   ├── AdminDashboard.jsx      # Admin statistics dashboard
│       │   ├── UserManagement.jsx      # User admin panel
│       │   └── VerificationHistory.jsx # Audit history view
│       │
│       └── assets/                     # Images, icons, etc.
│
├── android/                            # Android Native Application
│   └── ProDocVerify/
│       ├── build.gradle                # Project-level build config
│       ├── gradle.properties           # Gradle properties
│       ├── settings.gradle             # Gradle settings
│       │
│       └── app/
│           ├── build.gradle            # App-level build config
│           ├── proguard-rules.pro      # Code obfuscation rules
│           │
│           └── src/
│               └── main/
│                   ├── AndroidManifest.xml     # App manifest
│                   │
│                   ├── java/com/propdoc/verify/
│                   │   ├── MainActivity.kt     # Main activity
│                   │   └── SplashActivity.kt   # Splash screen
│                   │
│                   └── res/                    # Android resources
│                       ├── drawable/           # Images & shapes
│                       │   └── splash_bg.xml   # Splash background
│                       ├── layout/             # XML layouts
│                       │   ├── activity_main.xml
│                       │   └── activity_splash.xml
│                       └── values/             # Resources (strings, colors, themes)
│                           ├── colors.xml
│                           ├── strings.xml
│                           └── themes.xml
│
└── docs/                               # Documentation (optional)
    ├── ARCHITECTURE.md
    ├── DEVELOPMENT.md
    ├── DEPLOYMENT.md
    └── API_REFERENCE.md
```

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

### Required
- **Python 3.11+** — [Download](https://www.python.org/downloads/)
- **Node.js 18+ (LTS recommended)** — [Download](https://nodejs.org/)
- **Git** — [Download](https://git-scm.com/)

### For OCR Support
- **Tesseract OCR 5.x** — [Installation Guide](https://github.com/UB-Mannheim/tesseract/wiki)

### For Android Development (Optional)
- **Android Studio** — [Download](https://developer.android.com/studio)
- **Java Development Kit (JDK) 11+** — Usually bundled with Android Studio
- **Kotlin Plugin** — Included in Android Studio

### External Services
- **Groq API Key** (Free) — [Sign up](https://console.groq.com/keys)

---

## 🚀 Quick Start

### Step 1: Clone & Navigate
```bash
git clone https://github.com/yourusername/ai-property-doc-verification.git
cd "AI Property Document Verification System"
```

### Step 2: Install Tesseract OCR (Windows)

1. Download installer from: https://github.com/UB-Mannheim/tesseract/wiki
2. Run the installer (default path: `C:\Program Files\Tesseract-OCR`)
3. Verify installation:
```bash
tesseract --version
```

**If not in PATH**, update `backend/services/ocr_service.py`:
```python
import pytesseract
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
```

### Step 3: Backend Setup
```powershell
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment variables
copy .env.example .env
# Edit .env and add your GROQ_API_KEY

# Initialize database & run
python app.py
```
✅ Backend running at: **http://localhost:5000**

### Step 4: Frontend Setup
```powershell
cd ../frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
✅ Frontend running at: **http://localhost:5173**

### Step 5: Login
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@propdoc.gov.in | Admin@123 |
| Officer | officer@propdoc.gov.in | Officer@123 |

---

## 🔧 Backend Setup (Detailed)

### 1. Create Virtual Environment

```powershell
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux
```

### 2. Install Dependencies

```powershell
pip install -r requirements.txt
```

**Key dependencies:**
- Flask 3.0 — Web framework
- SQLAlchemy 2.0 — ORM
- python-dotenv — Environment variables
- pytesseract — OCR interface
- groq — Groq API client
- reportlab — PDF generation

### 3. Environment Configuration

Create `backend/.env`:
```bash
# Database
DATABASE_URL=sqlite:///database.db
SQLALCHEMY_ECHO=False

# Security
SECRET_KEY=your-secret-key-change-in-production
JWT_SECRET_KEY=your-jwt-secret-change-in-production

# File Upload
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=52428800  # 50MB

# AI Configuration
GROQ_API_KEY=gsk_your_api_key_here
GROQ_MODEL=llama3-70b-8192

# CORS
CORS_ORIGINS=http://localhost:5173

# Flask Configuration
FLASK_ENV=development
DEBUG=True
```

### 4. Start Backend Server

```powershell
python app.py
```

Output:
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

### Verify Backend Health

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "version": "1.0.0"
}
```

---

## 🎨 Frontend Setup (Detailed)

### 1. Install Dependencies

```powershell
cd frontend
npm install
```

**Key dependencies:**
- React 19 — UI library
- Vite 8 — Build tool (5-10x faster than Create React App)
- Material UI v5 — Component library
- Axios 1.17 — HTTP client
- React Router DOM 7 — Routing

### 2. Environment Configuration

Create `frontend/.env`:
```bash
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Start Development Server

```powershell
npm run dev
```

Output:
```
VITE v8.0.12  ready in 234 ms

➜  Local:   http://localhost:5173/
➜  Press h + enter to show help
```

### 4. Build for Production

```powershell
npm run build
npm run preview  # Preview production build
```

---

## 📱 Android Mobile App

### Project Overview
- **Language:** Kotlin
- **Min SDK:** Android 7.0 (API 24)
- **Target SDK:** Android 14 (API 34)
- **Compilation SDK:** Android 14 (API 34)

### Setup Instructions

1. **Open in Android Studio**
   - File → Open
   - Navigate to `android/ProDocVerify`
   - Wait for Gradle sync

2. **Configure Build**
   - Edit `app/build.gradle` if needed
   - Update package name if deploying separately

3. **Run on Emulator or Device**
   - Connect device or start emulator
   - Click "Run" in Android Studio (Shift+F10)

4. **Build APK for Distribution**
   ```bash
   cd android/ProDocVerify
   gradlew build  # Windows
   # ./gradlew build  # macOS/Linux
   ```
   APK location: `app/build/outputs/apk/`

### Key Android Components
- **MainActivity.kt** — Main entry point with UI logic
- **SplashActivity.kt** — Splash screen on app launch
- **AndroidManifest.xml** — App permissions and metadata
- **Resources** — Layouts, colors, themes, strings

---

## 🔑 Environment Configuration

### Backend (.env)

```bash
# Database
DATABASE_URL=sqlite:///database.db

# Security (change these in production!)
SECRET_KEY=dev-secret-key-change-in-production
JWT_SECRET_KEY=jwt-secret-key-change-in-production
JWT_ACCESS_TOKEN_EXPIRES=86400  # 24 hours
JWT_REFRESH_TOKEN_EXPIRES=2592000  # 30 days

# File Upload
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=52428800  # 50 MB

# OCR
# Optional: Set if Tesseract not in PATH
TESSERACT_PATH=C:\\Program Files\\Tesseract-OCR\\tesseract.exe

# AI Configuration (Groq)
GROQ_API_KEY=gsk_your_key_here
GROQ_MODEL=llama3-70b-8192

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# Flask
FLASK_ENV=development
DEBUG=True
```

### Frontend (.env)

```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:5000/api

# Optional: Feature flags
VITE_ENABLE_ANALYTICS=true
VITE_APP_NAME=ProDocVerify
```

---

## 📡 API Documentation

### Authentication Endpoints
```
POST   /api/auth/register          Register new user
POST   /api/auth/login             Login & get JWT tokens
GET    /api/auth/profile           Get current user profile
POST   /api/auth/refresh           Refresh access token
POST   /api/auth/logout            Logout (optional)
```

### Document Endpoints
```
POST   /api/documents/upload       Upload a new document
GET    /api/documents/             List documents (paginated)
GET    /api/documents/{id}         Get document details
PUT    /api/documents/{id}         Update document metadata
DELETE /api/documents/{id}         Delete a document
```

### OCR Endpoints
```
POST   /api/ocr/extract/{id}       Run OCR on document
GET    /api/ocr/result/{id}        Get OCR extraction results
GET    /api/ocr/status/{id}        Get OCR processing status
```

### Verification Endpoints
```
POST   /api/verify/{id}            Run AI verification
GET    /api/verify/result/{id}     Get verification results
GET    /api/verify/history/{id}    Get verification history
```

### Report Endpoints
```
GET    /api/reports/{id}           Get report data (JSON)
GET    /api/reports/download/{id}  Download PDF report
```

### Admin Endpoints
```
GET    /api/admin/stats            System statistics & metrics
GET    /api/admin/users            List all users
POST   /api/admin/users            Create new user
PUT    /api/admin/users/{id}/role  Update user role
PUT    /api/admin/users/{id}/toggle Activate/deactivate user
GET    /api/admin/documents        List all documents (admin view)
DELETE /api/admin/documents/{id}   Force delete document (admin only)
```

### Authentication Headers
All protected endpoints require:
```
Authorization: Bearer <access_token>
```

---

## 🗄️ Database Schema

### Users Table
```sql
user_id (PK)
username
email
password_hash
role (user | officer | admin)
is_active
created_at
updated_at
```

### Documents Table
```sql
document_id (PK)
user_id (FK)
filename
file_path
file_size
file_type (pdf | jpg | png)
document_type (sale_deed | title_deed | etc.)
upload_date
status (pending | processing | completed | error)
```

### OCR Results Table
```sql
ocr_id (PK)
document_id (FK)
extracted_text
confidence_score
processing_time
processed_at
```

### Verification Results Table
```sql
verification_id (PK)
document_id (FK)
verification_officer_id (FK)
confidence_score
fraud_risk_score
findings (JSON)
status (pending | verified | rejected)
verified_at
```

### Verification History Table
```sql
history_id (PK)
verification_id (FK)
action
timestamp
performed_by (FK -> user_id)
```

---

## 🤖 AI Configuration

### Getting Your Groq API Key

1. Go to https://console.groq.com/keys
2. Sign up with Google/GitHub
3. Create a new API key
4. Copy and add to `backend/.env`

### Groq Model Details

**Current Model:** `llama3-70b-8192`
- **Architecture:** Llama 3 70B parameters
- **Context Window:** 8192 tokens
- **Rate Limits:** Free tier: 30 requests/minute
- **Cost:** Free for development

### Fallback Mode

If `GROQ_API_KEY` is not set, the system uses **rule-based verification** instead:
- Checks for required fields
- Performs text consistency analysis
- Uses FuzzyWuzzy for string matching
- Still provides confidence scores

### AI Verification Process

1. **Text Extraction** → OCR extracts text from document
2. **Field Extraction** → AI identifies key fields (seller, buyer, date, property details)
3. **Consistency Check** → Validates field relationships
4. **Fraud Detection** → Analyzes for common fraud patterns
5. **Scoring** → Generates confidence + risk scores
6. **Report Generation** → Creates detailed PDF report

---

## 🚀 Deployment

### Docker Deployment (Recommended)

Create `Dockerfile`:
```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .

ENV FLASK_APP=app.py
EXPOSE 5000

CMD ["gunicorn", "--config", "gunicorn.conf.py", "app:create_app()"]
```

Build & run:
```bash
docker build -t propdoc-api .
docker run -p 5000:5000 -e GROQ_API_KEY=gsk_xxx propdoc-api
```

### Heroku Deployment

```bash
heroku login
heroku create your-app-name
git push heroku main
heroku config:set GROQ_API_KEY=gsk_xxx
heroku open
```

### Environment-Specific Configuration

**Production (.env.production)**
```bash
FLASK_ENV=production
DEBUG=False
SECRET_KEY=<generate-strong-random-key>
JWT_SECRET_KEY=<generate-strong-random-key>
DATABASE_URL=postgresql://user:pass@hostname/dbname
CORS_ORIGINS=https://yourdomain.com
```

---

## 🆘 Troubleshooting

### Issue: "Tesseract not found"
**Solution:**
1. Install Tesseract: https://github.com/UB-Mannheim/tesseract/wiki
2. Add to `ocr_service.py`:
   ```python
   pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
   ```
3. Restart backend

### Issue: "GROQ_API_KEY not found"
**Solution:**
1. Get free key: https://console.groq.com/keys
2. Add to `backend/.env`:
   ```bash
   GROQ_API_KEY=gsk_your_key_here
   ```
3. Restart backend (falls back to rule-based if not set)

### Issue: CORS errors in browser
**Solution:**
1. Check `backend/.env`:
   ```bash
   CORS_ORIGINS=http://localhost:5173
   ```
2. Ensure frontend URL matches
3. Restart backend

### Issue: Port already in use
**Solution:**
```bash
# Find process using port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in app.py
app.run(port=5001)
```

### Issue: Database locked
**Solution:**
- Close all other instances of the app
- Delete `backend/instance/database.db` to reset
- Restart backend

### Issue: File upload fails
**Solution:**
1. Check `uploads/` folder exists and is writable
2. Verify `MAX_CONTENT_LENGTH` in `backend/.env` is large enough
3. Check file type is in `ALLOWED_EXTENSIONS`

---

## 🤝 Contributing

### Setup Development Environment

1. Fork the repository
2. Clone your fork
3. Create a feature branch: `git checkout -b feature/amazing-feature`
4. Install dev dependencies (if any)
5. Make your changes
6. Test thoroughly
7. Commit with clear messages: `git commit -m 'Add amazing feature'`
8. Push to branch: `git push origin feature/amazing-feature`
9. Open a Pull Request

### Code Style

- **Python:** Follow PEP 8, use `black` for formatting
- **JavaScript/React:** Follow ESLint config, use `prettier` for formatting
- **Kotlin:** Follow Google's Kotlin style guide

### Testing

```bash
# Run backend tests (if available)
cd backend
pytest

# Run frontend lint
cd frontend
npm run lint
```

---

## 📜 License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) file for details.

---

## 👥 Support & Community

- 📧 **Issues:** Report bugs on [GitHub Issues](https://github.com/yourusername/ai-property-doc-verification/issues)
- 💬 **Discussions:** Join our [GitHub Discussions](https://github.com/yourusername/ai-property-doc-verification/discussions)
- 📚 **Documentation:** See [docs/](docs/) folder for detailed guides

---

## 🙏 Acknowledgments

Built with:
- [Groq API](https://groq.com/) — Fast AI inference
- [Tesseract OCR](https://github.com/tesseract-ocr) — Open-source OCR
- [Flask](https://flask.palletsprojects.com/) — Lightweight Python framework
- [React](https://react.dev/) — Modern UI library
- [Material UI](https://mui.com/) — Beautiful components

---

<div align="center">

**Made with ❤️ by the ProDocVerify Team**

[⬆ Back to top](#-ai-property-document-verification-system)

</div>
