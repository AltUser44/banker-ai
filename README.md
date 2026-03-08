# Banker AI Platform

<img width="1893" height="1034" alt="Screenshot 2026-03-08 131912" src="https://github.com/user-attachments/assets/1866316c-339c-48f3-9e6b-2596dc3debb1" />


Banker AI is an M&A Intelligence Platform that leverages AI to analyze company profiles and discover potential acquirers, generate narratives, and provide rationale for M&A activity. The project consists of two main parts:

- **Frontend**: A Next.js/React web application for user interaction.
- **Backend**: A FastAPI-based Python server for AI-driven analysis and data processing.

---

## Project Structure

```
root/
  backend/    # Python FastAPI backend (AI, analysis, API)
  frontend/   # Next.js/React frontend (UI, user interaction)
```

---

## Getting Started

### Prerequisites
- Node.js (v16+) and npm or pnpm (for frontend)
- Python 3.10+ and pip (for backend)

---

## Frontend Setup

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   # or
   pnpm install
   ```
2. **Run the development server:**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```
   The app will be available at [http://localhost:3000](http://localhost:3000).

---

## Backend Setup

1. **Install dependencies:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
2. **Run the FastAPI server:**
   ```bash
   uvicorn api_server:app --reload
   ```
   The API will be available at [http://localhost:8000](http://localhost:8000).

---

## How It Works
- The **frontend** sends requests to the backend API (default: `http://localhost:8000`).
- Key endpoints include `/discover-acquirers`, `/narrative-generation`, and `/rationale-generation`.
- Results are displayed in the UI and saved for navigation between pages.

---

## Configuration
- If your backend runs on a different host/port, update the API URL in the frontend code (see `frontend/app/page.tsx`).
- Static assets (logos, placeholders) are in `frontend/public/`.

---

## Additional Notes
- For more details, see the code in the `frontend/app/` and `frontend/components/` directories, and backend modules in `backend/lib/` and `backend/models/`.
- Make sure both frontend and backend are running for full functionality. 
