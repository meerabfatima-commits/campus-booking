# Campus Lab Equipment

CSC337 lab final, variant 0 (lab equipment and loans). Next.js frontend in `src/`, booking API in `booking-api/`.

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `NEXTAUTH_SECRET` to a long random string.
3. `npm run api` in one terminal, `npm run dev` in another, then open http://localhost:3000.

`npm test` runs the Jest component tests, then the Playwright test (needs Google Chrome).

## Deploy

1. API: on a Node host such as Render, set the root directory to `booking-api`, the start command to `npm start`, and
   `API_TOKEN_SECRET` to a long random string. Data is in memory and resets on restart.
2. Frontend: import the repository in Vercel and set `API_BASE_URL` (the API's public URL) and `NEXTAUTH_SECRET`.
