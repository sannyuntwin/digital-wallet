# Burmese Fund

Demo mode:
- Frontend runs with mock data by default in development (`frontend/.env.development` sets `VITE_DEMO_MODE=true`).
- Demo users:
  - `admin@example.com` / `admin123456`
  - `user@example.com` / `user123456`
- To use real backend API instead, set `VITE_DEMO_MODE=false`.

1. Start backend + database in Docker (from project root)
docker compose up --build -d

2. Start frontend locally
cd frontend
npm install
npm run dev

Backend runs as one Python service on port 8000.

Seed users (created automatically on startup):
- admin: `admin@example.com` / `admin123456`
- user: `user@example.com` / `user123456`
