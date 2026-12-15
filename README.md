# CareDesk — Patient Admission Management App

A responsive full-stack patient admission management application built for the DScribe Full Stack Developer Intern Round 1 task.

## Tech stack
- Frontend: React.js + Vite + CSS
- Backend: Python + FastAPI
- Database: SQLite (records persist in `patients.db`)
- API: REST

## Features
- Add, list, edit and delete patients (delete requires confirmation)
- Search patients by name
- Filter by ward, department and doctor
- Mark patients as discharged
- Frontend and backend validation
- Responsive layout for mobile, tablet and desktop
- SQLite database persists across backend restarts

## Patient dropdown options
- Gender: Male, Female, Other
- Ward: General Ward, ICU, Private Ward, Emergency
- Department: Cardiology, Neurology, Orthopedics, Pediatrics, General Medicine
- Doctor: Dr. Ananya Rao, Dr. Rahul Sharma, Dr. Priya Nair, Dr. Arjun Kumar

These are sample selectable options and can be updated in `backend/main.py` and `frontend/src/App.jsx`.

## Run locally

### 1. Backend
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
Backend: http://localhost:8000  
Interactive API docs: http://localhost:8000/docs

### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
```
Create `.env` from `.env.example` and keep:
```env
VITE_API_URL=http://localhost:8000
```
Then run:
```bash
npm run dev
```
Frontend: http://localhost:5173

## API endpoints
- `GET /api/patients` — list; optional `search`, `ward`, `department`, `doctor` query parameters
- `POST /api/patients` — create
- `PUT /api/patients/{id}` — update
- `PATCH /api/patients/{id}/discharge` — mark discharged
- `DELETE /api/patients/{id}` — delete
- `GET /api/options` — dropdown options

## Deployment outline

### Backend on Render
1. Push this project to GitHub.
2. In Render, create a new **Web Service** connected to the repository.
3. Set **Root Directory** to `backend`.
4. Build command: `pip install -r requirements.txt`
5. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add a persistent disk mounted at `/var/data` and set environment variable `DB_PATH=/var/data/patients.db`. This is important because the SQLite database must survive restarts/redeploys.
7. After deploy, copy the backend service URL.

### Frontend on Vercel
1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variable `VITE_API_URL` with your deployed Render backend URL (no trailing slash).
6. Deploy and open the live site.

### CORS
For production, set the backend environment variable `FRONTEND_ORIGIN` to the exact Vercel frontend URL. The current starter uses permissive CORS by default for local development; tighten it for production.

## Before submission
- Test every mandatory feature on the deployed link.
- Add screenshots of the working app to this README.
- Replace the live link below after deployment.
- Confirm the backend uses a persistent disk and `DB_PATH=/var/data/patients.db`.

## Live links
- Frontend: _Add deployed Vercel URL_
- Backend: _Add deployed Render URL_

## Screenshots
_Add dashboard and add/edit form screenshots here._
