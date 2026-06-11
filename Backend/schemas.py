from pydantic import BaseModel, EmailStr, field_validator
from datetime import date
from typing import Optional

class PatientCreate(BaseModel):
    full_name   : str
    dob         : date
    email       : EmailStr
    glucose     : float
    haemoglobin : float
    cholesterol : float

    @field_validator("dob")
    @classmethod
    def dob_must_not_be_future(cls, v):
        if v > date.today():
            raise ValueError("Date of birth cannot be a future date")
        return v

    @field_validator("glucose", "haemoglobin", "cholesterol")
    @classmethod
    def values_must_be_positive(cls, v):
        if v <= 0:
            raise ValueError("Blood test values must be positive numbers")
        return v

class PatientUpdate(BaseModel):
    full_name   : Optional[str]   = None
    dob         : Optional[date]  = None
    email       : Optional[EmailStr] = None
    glucose     : Optional[float] = None
    haemoglobin : Optional[float] = None
    cholesterol : Optional[float] = None

class PatientResponse(BaseModel):
    id          : int
    full_name   : str
    dob         : date
    email       : str
    glucose     : float
    haemoglobin : float
    cholesterol : float
    remarks     : Optional[str] = None

    class Config:
        from_attributes = True