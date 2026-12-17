# Triply Production Deployment Guide

This guide prepares Triply for a production deployment. The repository does not currently prescribe a hosting provider, so choose a frontend host, a Node.js backend host, and a managed MySQL provider before creating production resources.

## Architecture

- Frontend: React + Vite static build from `frontend/`.
- Backend: Express API started with `npm start` from `backend/`.
- Database: MySQL. Import the SQL files in the order documented in the root README.

## 1. Prepare the production database

1. Create a MySQL database and a dedicated application user.
2. Grant the application user only the permissions required by the API.
3. Import the schema/data files in this order:
   - `database/triply_countries.sql`
   - `database/triply_destinations.sql`
   - `database/triply_activities.sql`
   - `database/triply_hotels.sql`
4. Keep database credentials in the backend host's secret/environment settings. Never commit production credentials.

## 2. Deploy the backend

Deploy the `backend/` directory as a Node.js service.

Required environment variables:

| Variable | Production value |
| --- | --- |
| `DB_HOST` | Managed MySQL hostname |
| `DB_USER` | Dedicated database username |
| `DB_PASSWORD` | Secret database password |
| `DB_NAME` | Production database name |
| `DB_PORT` | Provider's MySQL port |
| `PORT` | Supplied by the hosting platform, if required |
| `CORS_ORIGIN` | Exact public frontend origin(s), comma-separated |

Optional:
- `ADMIN_API_KEY`: configure only if image-maintenance endpoints are required. Keep it server-side and send it only through the `x-admin-key` header from a trusted private tool.

Start command: `npm start`

After deployment, verify `/api/health` returns HTTP 200 and reports both API and database as healthy. A 503 response means the API is reachable but its database check failed.

## 3. Deploy the frontend

Deploy `frontend/` as a static Vite application.

- Install command: `npm ci`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://YOUR_API_HOST/api`

Replace the example value with the actual backend API URL before building. Vite environment variables are embedded in the client bundle; never put secrets or `ADMIN_API_KEY` in a `VITE_*` variable.

## 4. Configure CORS and verify the integration

1. Set backend `CORS_ORIGIN` to the exact frontend origin, including scheme and any required port.
2. If there are multiple trusted frontend origins, separate them with commas.
3. Redeploy/restart the backend after changing environment variables.
4. Open the frontend and verify that Explore, destination details, hotels, activities, and maps load from the production API.
5. Confirm that browser developer tools show no CORS, mixed-content, or failed API requests.

## 5. Production smoke-test checklist

- [ ] Frontend loads over HTTPS.
- [ ] Backend `/api/health` returns 200.
- [ ] Countries and destinations load.
- [ ] Destination details, activities, and hotels load.
- [ ] Search, filters, sorting, and direct destination URLs work.
- [ ] Favorites persist after refresh.
- [ ] Trip creation, editing, activity changes, and deletion work.
- [ ] Profile edits persist after refresh.
- [ ] Images and map tiles load.
- [ ] Mobile navigation and layouts work at narrow widths.
- [ ] No secrets, local `.env` files, or production credentials are exposed in the repository.

## Current data persistence limitation

Profile details, favorites, and itinerary data currently use browser `localStorage`. They persist in the same browser profile but are not account-backed and do not synchronize between devices. Production hosting does not change this behavior. User authentication and server-side user data storage are a separate future feature.

## Before announcing the live demo

Run the repository CI checks and complete the smoke-test checklist against the deployed URLs. Do not describe the application as deployed until the real frontend, backend, and database URLs have been configured and verified.
