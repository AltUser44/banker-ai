# Banker AI Frontend

This is the frontend for the Banker AI M&A Intelligence Platform.

## Getting Started

### 1. Install Dependencies

Make sure you have Node.js (v16+) and npm or pnpm installed. Then, install dependencies:

```bash
cd frontend/
npm install
# or
pnpm install
```

### 2. Run the Frontend

Start the development server:

```bash
npm run dev
# or
pnpm dev
```

The app will be available at `http://localhost:3000` by default.

## API Connection

The frontend expects the backend API to be running at `http://localhost:8000` (see backend/README.md).

- When you submit a company profile, the frontend sends a POST request to `/discover-acquirers` on the backend.
- The results are displayed in the UI and saved to local storage for navigation between pages.

## Configuration

- If your backend runs on a different host/port, update the API URL in the fetch call in `app/page.tsx`.
- Static assets (logos, placeholders) are in the `public/` directory.

---
For more details, see the code in the `app/` and `components/` directories. 