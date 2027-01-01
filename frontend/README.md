# Pulse frontend

## Local development

1. Install Node.js 20.9 or later.
2. From this directory, copy `.env.example` to `.env.local` and set
   `NEXT_PUBLIC_API_BASE_URL` to the FastAPI origin (the example uses
   `http://localhost:8000`).
3. Install dependencies and start Next.js:

   ```powershell
   npm install
   npm run dev
   ```

4. Open `http://localhost:3000`.

The Next.js rewrite proxies `/api/backend/*` to the configured backend origin.
This keeps browser requests same-origin and forwards the backend's HttpOnly
session and CSRF cookies without requiring a permissive FastAPI CORS policy.
Set the environment variable before building and running a production build.

The backend must be running with its database configured and its Alembic
migrations applied. Registration creates an account but does not create a
session, so the frontend takes a newly registered user to sign in.

## Implemented backend integration

- `GET /auth/csrf`, `POST /auth/register`, `POST /auth/login`, and
  `POST /auth/logout`
- `GET /endpoints`, `POST /endpoints`, `GET /endpoints/{endpoint_id}`, and
  `PATCH /endpoints/{endpoint_id}`

Endpoint configuration includes optional `headers` and `query_params` maps.
Empty maps are sent as `null`; populated maps use string keys and values.

The current API does not provide endpoint deletion, a current-user profile
route, or monitoring metrics/check history. The UI does not simulate those
features.
