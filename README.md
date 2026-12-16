# Patient Admission Management System

A full-stack web application for managing hospital patient admissions, patient records, and discharge information.

## Live Application

- **Frontend:** https://dscribe-patient-frontend-bov4.onrender.com
- **Backend API:**https://dscribe-patient-admission-management.onrender.com
- **API Documentation:** https://dscribe-patient-admission-management.onrender.com/docs

## Technology Stack

- Frontend: React.js, Vite, CSS
- Backend: Python, FastAPI
- Database: PostgreSQL (Neon)
- Deployment: Render
- Version Control: Git and GitHub

## Features

- Add new patient records.
- View all admitted patients.
- Edit patient information.
- Delete patients with confirmation.
- Search patients by name.
- Filter patients by ward, department, and doctor.
- Mark patients as discharged.
- Validate patient information.
- Responsive design for desktop, tablet, and mobile.
- Persistent database storage using PostgreSQL.

## Patient Information

The application manages:

- Name
- Age
- Gender
- Ward
- Department
- Doctor
- Admission Date
- Admission Status

## Run Locally

### Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Set the database connection string:

```powershell
$env:DATABASE_URL="your_neon_database_url"
```

Start the backend:

```bash
uvicorn main:app --reload
```

Backend documentation: http://127.0.0.1:8000/docs

### Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```text
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend: http://localhost:5173

## Database

The application uses Neon PostgreSQL to store patient records persistently.

## Screenshots

## Screenshots

### Dashboard
![Dashboard](Dashboard.png)

### Add new Patient
![Add Patient Form](Add_Patient_form.png)

### List of patients
![List_of_Patients](List_of_Patients.png)

### Department_filter
![Department_filter](Department_filter.png)

### Doctor Filter
![Doctor filter](Doctor_filter.png)

## Ward filter
![Ward_filter](Ward_filter.png)
## Repository
List Of Patients.png

https://github.com/jkkruthi-max/DScribe-Patient-Admission-Management
