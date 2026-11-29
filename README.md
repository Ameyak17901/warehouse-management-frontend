# Warehouse Management System — Frontend UI

React 18 + TypeScript + Vite frontend for the 5×5 Warehouse Management System, backed by the Django REST Framework API (`api-backend`).

## Supported Runtimes
- **Node.js**: 20+ (verified on v22.17.0)
- **Python (API)**: 3.11+

## Related Documentation
- [DESIGN.md](./DESIGN.md) — Architecture, data relationships, workflows, RBAC, and trade-offs
- [AI_USAGE.md](./AI_USAGE.md) — AI workflow, verification steps, and human review summary
- Backend setup: `../api-backend/README.md`

## Local Setup

### 1. Start the Backend API
```bash
cd ../api-backend
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000 --noreload
```

### 2. Start the Frontend UI
```bash
npm install
npm start
```
`npm start` honours `HOST` (default `127.0.0.1`) and `PORT` (default `5173`).

## Environment Variables

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` / `REACT_APP_API_BASE_URL` / `API_BASE_URL` | Backend API base URL | `http://127.0.0.1:8000` |
| `HOST` | Vite dev server host | `127.0.0.1` |
| `PORT` | Vite dev server port | `5173` |
| `UI_BASE_URL` / `BASE_URL` | Target UI URL for Playwright | `http://127.0.0.1:5173` |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Path for full Playwright JSON report | `playwright-report/test-results.json` |
| `EVAL_ADMIN_USERNAME` / `EVAL_ADMIN_PASSWORD` | Demo Admin credentials for Playwright | — |
| `EVAL_AUDITOR_USERNAME` / `EVAL_AUDITOR_PASSWORD` | Demo Auditor credentials for Playwright | — |
| `EVAL_TECHNICIAN_USERNAME` / `EVAL_TECHNICIAN_PASSWORD` | Demo Technician credentials for Playwright | — |

Demo usernames: `demo_admin`, `demo_auditor`, `demo_technician` (passwords are supplied via environment variables or deployment secrets and are never committed).

## Running Playwright E2E Tests

Ensure both the API and UI servers are running, then execute:
```bash
npx playwright install chromium
npm test
```

## Known Limitations
- Cross-session map synchronization uses 4-second polling rather than WebSockets.
- Shuttle status is read-only and database-backed; hardware simulation is out of scope.
