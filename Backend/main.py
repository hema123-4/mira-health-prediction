from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from datetime import date
import models, schemas, ai_service
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="MIRA Health Prediction")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="../frontend/static"), name="static")

@app.get("/")
def serve_frontend():
    return FileResponse("../frontend/index.html")


# ─── CREATE ───────────────────────────────────────────────
@app.post("/patients", response_model=schemas.PatientResponse)
def create_patient(patient: schemas.PatientCreate, db: Session = Depends(get_db)):

    existing = db.query(models.Patient).filter(
        models.Patient.email == patient.email
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    remarks = ai_service.get_health_prediction(
        full_name   = patient.full_name,
        glucose     = patient.glucose,
        haemoglobin = patient.haemoglobin,
        cholesterol = patient.cholesterol
    )

    db_patient = models.Patient(
        full_name   = patient.full_name,
        dob         = patient.dob,
        email       = patient.email,
        glucose     = patient.glucose,
        haemoglobin = patient.haemoglobin,
        cholesterol = patient.cholesterol,
        remarks     = remarks
    )

    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient


# ─── READ ALL ─────────────────────────────────────────────
@app.get("/patients", response_model=list[schemas.PatientResponse])
def get_all_patients(db: Session = Depends(get_db)):
    return db.query(models.Patient).all()


# ─── READ ONE ─────────────────────────────────────────────
@app.get("/patients/{patient_id}", response_model=schemas.PatientResponse)
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(
        models.Patient.id == patient_id
    ).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


# ─── UPDATE ───────────────────────────────────────────────
@app.put("/patients/{patient_id}", response_model=schemas.PatientResponse)
def update_patient(patient_id: int, updated: schemas.PatientUpdate, 
                   db: Session = Depends(get_db)):

    patient = db.query(models.Patient).filter(
        models.Patient.id == patient_id
    ).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    changed_fields = updated.model_dump(exclude_none=True)
    for field, value in changed_fields.items():
        setattr(patient, field, value)

    blood_fields = {"glucose", "haemoglobin", "cholesterol"}
    if blood_fields.intersection(changed_fields.keys()):
        patient.remarks = ai_service.get_health_prediction(
            full_name   = patient.full_name,
            glucose     = patient.glucose,
            haemoglobin = patient.haemoglobin,
            cholesterol = patient.cholesterol
        )

    db.commit()
    db.refresh(patient)
    return patient


# ─── DELETE ───────────────────────────────────────────────
@app.delete("/patients/{patient_id}")
def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(
        models.Patient.id == patient_id
    ).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    db.delete(patient)
    db.commit()
    return {"message": f"Patient {patient.full_name} deleted successfully"}