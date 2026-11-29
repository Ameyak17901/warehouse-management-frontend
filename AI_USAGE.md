# AI Usage Summary

## Tools Used
- **Antigravity AI coding assistant**: Used for planning, spec authoring, Django REST API scaffolding, React + TypeScript UI implementation, and Playwright E2E test authoring.

## Tasks Supported
- Breaking down `Design_Round.md` into a structured specification and implementation issues.
- Generating Django models, serializers, RBAC permission classes, views, and idempotent `seed_demo` management command.
- Generating React + TypeScript pages, Tailwind CSS components, API client, and Playwright test suite.

## Verification & Concrete Checks Performed
- Ran `python manage.py makemigrations`, `python manage.py migrate --noinput`, `python manage.py seed_demo`, `python manage.py check`, and `python manage.py test` (6 tests passing).
- Ran `npm run typecheck` (`tsc --noEmit`) and `npm run build` (`vite build`) on the frontend with zero errors.
- Diagnosed and fixed `SQLITE_PATH` migration mismatch (`db.sqlite` vs `db.sqlite3`) and initial empty user table during local admin login testing.

## Remaining Uncertainty
- Hosted deployment URLs and live cloud database provisioning remain to be configured when deploying to the chosen free-tier providers.
