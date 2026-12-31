# Campus Lab Equipment

CSC337 lab final, variant 0 (lab equipment and loans). Next.js frontend in `src/`, booking API in `booking-api/`.

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `NEXTAUTH_SECRET` to a long random string.
3. `npm run api` in one terminal, `npm run dev` in another, then open http://localhost:3000.

`npm test` runs the Jest component tests, then the Playwright test (needs Google Chrome).

## Deploy

Both parts are Vercel projects imported from this repository.

1. API: set the root directory to `booking-api` and `API_TOKEN_SECRET` to a long random string.
2. Frontend: keep the default root directory and set `API_BASE_URL` (the API project's public URL) and `NEXTAUTH_SECRET`.

The API keeps its data in memory. On Vercel, bookings can disappear when a function instance restarts or a second one
starts. A Node host that runs one long-lived process (`npm start` in `booking-api`) avoids this between restarts.
