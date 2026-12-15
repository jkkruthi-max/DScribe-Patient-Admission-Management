from datetime import date
from typing import Literal
import os
import re
import sqlite3

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

DB_PATH = os.getenv("DB_PATH", "patients.db")

GENDERS = ["Male", "Female", "Other"]
WARDS = ["General Ward", "ICU", "Private Ward", "Emergency"]
DEPARTMENTS = ["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "General Medicine"]
DOCTORS = ["Dr. Ananya Rao", "Dr. Rahul Sharma", "Dr. Priya Nair", "Dr. Arjun Kumar"]

def connect():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def initialize_db():
    with connect() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS patients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                age INTEGER NOT NULL,
                gender TEXT NOT NULL,
                ward TEXT NOT NULL,
                department TEXT NOT NULL,
                doctor TEXT NOT NULL,
                admission_date TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Admitted'
            )
        """)
        conn.commit()

initialize_db()
app = FastAPI(title="Patient Admission Management API", version="1.0.0")

origins = os.getenv("FRONTEND_ORIGIN", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if origins == ["*"] else origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PatientInput(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    age: int = Field(ge=0, le=120)
    gender: Literal["Male", "Female", "Other"]
    ward: Literal["General Ward", "ICU", "Private Ward", "Emergency"]
    department: Literal["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "General Medicine"]
    doctor: Literal["Dr. Ananya Rao", "Dr. Rahul Sharma", "Dr. Priya Nair", "Dr. Arjun Kumar"]
    admission_date: date
    status: Literal["Admitted", "Discharged"] = "Admitted"

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()
        if not re.fullmatch(r"[A-Za-z ]+", value):
            raise ValueError("Name must contain letters and spaces only.")
        if not value:
            raise ValueError("Name is required.")
        return value

    @field_validator("admission_date")
    @classmethod
    def validate_admission_date(cls, value):
        if value > date.today():
            raise ValueError("Admission date cannot be in the future.")
        return value

def row_to_dict(row):
    item = dict(row)
    return item

@app.get("/")
def root():
    return {"message": "Patient Admission Management API is running"}

@app.get("/api/options")
def options():
    return {
        "genders": GENDERS, "wards": WARDS,
        "departments": DEPARTMENTS, "doctors": DOCTORS
    }

@app.get("/api/patients")
def list_patients(
    search: str = "",
    ward: str = "",
    department: str = "",
    doctor: str = ""
):
    query = "SELECT * FROM patients WHERE 1=1"
    params = []
    if search.strip():
        query += " AND name LIKE ?"
        params.append(f"%{search.strip()}%")
    for column, value in [("ward", ward), ("department", department), ("doctor", doctor)]:
        if value:
            query += f" AND {column} = ?"
            params.append(value)
    query += " ORDER BY id DESC"
    with connect() as conn:
        rows = conn.execute(query, params).fetchall()
    return [row_to_dict(row) for row in rows]

@app.post("/api/patients", status_code=status.HTTP_201_CREATED)
def create_patient(patient: PatientInput):
    data = patient.model_dump()
    data["admission_date"] = data["admission_date"].isoformat()
    with connect() as conn:
        cursor = conn.execute("""
            INSERT INTO patients
            (name, age, gender, ward, department, doctor, admission_date, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, tuple(data.values()))
        conn.commit()
        row = conn.execute("SELECT * FROM patients WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return row_to_dict(row)

@app.put("/api/patients/{patient_id}")
def update_patient(patient_id: int, patient: PatientInput):
    data = patient.model_dump()
    data["admission_date"] = data["admission_date"].isoformat()
    with connect() as conn:
        existing = conn.execute("SELECT id FROM patients WHERE id = ?", (patient_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Patient not found.")
        conn.execute("""
            UPDATE patients SET name=?, age=?, gender=?, ward=?, department=?,
            doctor=?, admission_date=?, status=? WHERE id=?
        """, (*data.values(), patient_id))
        conn.commit()
        row = conn.execute("SELECT * FROM patients WHERE id = ?", (patient_id,)).fetchone()
    return row_to_dict(row)

@app.patch("/api/patients/{patient_id}/discharge")
def discharge_patient(patient_id: int):
    with connect() as conn:
        existing = conn.execute("SELECT id FROM patients WHERE id = ?", (patient_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Patient not found.")
        conn.execute("UPDATE patients SET status='Discharged' WHERE id=?", (patient_id,))
        conn.commit()
        row = conn.execute("SELECT * FROM patients WHERE id=?", (patient_id,)).fetchone()
    return row_to_dict(row)

@app.delete("/api/patients/{patient_id}")
def delete_patient(patient_id: int):
    with connect() as conn:
        cursor = conn.execute("DELETE FROM patients WHERE id=?", (patient_id,))
        conn.commit()
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Patient not found.")
    return {"message": "Patient deleted successfully."}
