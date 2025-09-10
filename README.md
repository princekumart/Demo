# Dev Innovations Labs - Mini CRM (MERN) — Ready-to-run for VS Code

This is a minimal MERN sample app packed for quick local testing.  
It includes:
- Backend (Express + Mongoose) with JWT auth, customers, leads.
- Frontend (React) with register/login, customer list, add/edit customer, customer detail + leads.
- Simple validation and a unit test for one backend route.

IMPORTANT:
1. Install MongoDB locally and run it, or use MongoDB Atlas and set a connection string.
2. Two terminals required: one for backend and one for frontend.

## Quick start (Linux/Mac/Windows WSL)
1. Extract the zip and open the folder in VS Code.
2. Backend:
   - `cd backend`
   - `cp .env.example .env` and edit `MONGO_URI` (or use local mongodb `mongodb://localhost:27017/mini-crm`)
   - `npm install`
   - `npm run dev` (starts on port 5000)
3. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm start` (starts on port 3000)
4. Open http://localhost:3000

This package is intentionally minimal to keep it easy to run and inspect.
If you see any errors, check that MongoDB is reachable and that you copied the .env file.

## What is included
- backend/: Express API with auth (JWT), customers, leads, basic validation.
- frontend/: React app (Create React App-like minimal files) - login/register, dashboard.
- schema-diagram.txt: simple ASCII schema diagram.

## Notes
- Default JWT secret is in .env.example. Change it for production.
- This is a lightweight test project intended to run locally for evaluation.

Good luck and enjoy! — Generated for your request.
