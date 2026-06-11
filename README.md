# MIRA - Medical Intelligence Robotic Automation

![Python](https://img.shields.io/badge/Python-3.10+-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-purple)
![Gemini](https://img.shields.io/badge/Gemini-AI-orange)

A full-stack health prediction application that collects patient blood test results and uses **Google Gemini AI** to automatically generate health risk assessments and predictions.

Built as part of a technical assessment for the **Junior AI/ML Developer** position at **Gokul Infocare**.

---

## Project Overview

MIRA (Medical Intelligence Robotic Automation) is a web-based patient management system that:

- Collects patient details and blood test results
- Validates all inputs before saving
- Automatically calls the **Gemini AI API** to generate a health prediction
- Displays results in a clean, color-coded dashboard
- Supports full **CRUD** operations on patient records

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI (Python) |
| Database | SQLite via SQLAlchemy |
| Validation | Pydantic v2 |
| AI Integration | Google Gemini API |
| Frontend | HTML5 + Bootstrap 5 |
| Styling | CSS3 + Bootstrap Icons |
| Environment | python-dotenv |

---

## Features

- **Create** patient records with full name, DOB, email, and blood test values
- **Read** all patient records in a clean dashboard table
- **Update** patient details — AI re-predicts automatically if blood values change
- **Delete** patient records with confirmation dialog
- **Input Validation:**
  - Valid email format enforced
  - Date of birth cannot be a future date
  - Blood test values must be positive numbers
  - Duplicate emails rejected
- **AI Health Prediction** via Gemini API on every patient save
- **Color-coded badges** for blood values (green/yellow/red) based on medical ranges
- **Loading spinner** while AI prediction is being generated

---

## Project Structure

```
health_prediction/
├── backend/
│   ├── main.py            # FastAPI app, all CRUD routes
│   ├── models.py          # SQLAlchemy Patient model
│   ├── database.py        # SQLite connection and session
│   ├── schemas.py         # Pydantic request/response schemas
│   └── ai_service.py      # Google Gemini API integration
├── frontend/
│   ├── index.html         # Main dashboard UI
│   └── static/
│       ├── style.css      # Custom styles
│       └── app.js         # Frontend CRUD logic
├── requirements.txt       # Python dependencies
├── .env                   # API key - NOT pushed to GitHub
├── .gitignore             # Ignores .env, venv, __pycache__, *.db
└── README.md
```

---

## Setup Instructions

### 1. Clone the repository

```
git clone https://github.com/YOUR_USERNAME/mira-health-prediction.git
cd mira-health-prediction
```

### 2. Create and activate virtual environment

```
# Create
python -m venv venv

# Activate on Windows
venv\Scripts\activate

# Activate on Mac/Linux
source venv/bin/activate
```

### 3. Install dependencies

```
pip install -r requirements.txt
```

### 4. Create your .env file

Create a file named .env in the project root folder and add:

```
GEMINI_API_KEY=your_api_key_here
```

Get a free Gemini API key at: https://aistudio.google.com/apikey

### 5. Run the application

```
cd backend
uvicorn main:app --reload
```

### 6. Open in browser

```
http://127.0.0.1:8000
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /patients | Get all patient records |
| POST | /patients | Create new patient + AI prediction |
| GET | /patients/{id} | Get single patient by ID |
| PUT | /patients/{id} | Update patient + re-predict if blood values changed |
| DELETE | /patients/{id} | Delete patient record |

---

## Sample Request — Create Patient

```
POST /patients
{
  "full_name": "Priya Sharma",
  "dob": "1995-06-15",
  "email": "priya@gmail.com",
  "glucose": 90.0,
  "haemoglobin": 14.5,
  "cholesterol": 175.0
}
```

---

## Normal Reference Ranges

| Blood Test | Normal Range | Warning | Danger |
|------------|-------------|---------|--------|
| Glucose | 70-100 mg/dL | 101-125 mg/dL | 126+ mg/dL |
| Haemoglobin | 12-17 g/dL | 10-11.9 g/dL | below 10 g/dL |
| Cholesterol | below 200 mg/dL | 200-239 mg/dL | 240+ mg/dL |

---

## How AI Prediction Works

1. User submits patient form with blood test values
2. FastAPI backend validates all inputs via Pydantic schemas
3. ai_service.py builds a structured medical prompt
4. Prompt is sent to Google Gemini API
5. Gemini compares values against normal medical ranges
6. Returns a 2-3 sentence health risk assessment
7. Prediction saved in the remarks field in SQLite
8. Displayed in the dashboard under AI Remarks column

---

## Validation Rules

| Field | Rule |
|-------|------|
| Full Name | Required, cannot be empty |
| Date of Birth | Required, cannot be a future date |
| Email | Required, must be valid format, must be unique |
| Glucose | Required, must be a positive number |
| Haemoglobin | Required, must be a positive number |
| Cholesterol | Required, must be a positive number |

---

## Why This Tech Stack

- **FastAPI** — modern Python framework with automatic API docs at /docs
- **SQLite** — lightweight file-based database, zero setup required
- **SQLAlchemy** — robust ORM for clean database operations
- **Pydantic v2** — powerful data validation with clear error messages
- **Gemini API** — free tier, reliable, great at medical text analysis
- **Bootstrap 5** — clean responsive UI without heavy JavaScript frameworks

---

## Challenges and Solutions

| Challenge | Solution |
|-----------|----------|
| Gemini model name changes across SDK versions | Implemented fallback list of model names |
| SQLAlchemy v2 import changes | Updated to use sqlalchemy.orm declarative_base |
| CORS blocking frontend API calls | Added CORSMiddleware to FastAPI app |
| AI re-prediction on every edit | Only re-calls Gemini if blood values actually changed |

---

## Author

**Muchumarri Hemalatha**
- GitHub: https://github.com/hema123-4
- LinkedIn: https://linkedin.com/in/hemalatha-muchumarri-b34110279

---

## License

This project was built as a technical assessment submission for Gokul Infocare.