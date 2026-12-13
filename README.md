# SplitEasy

SplitEasy is a full-stack expense splitter built for the CodGen virtual internship. Create private groups, track who paid for each expense, and use Settle Up to see who should pay whom in INR. SplitEasy suggests payments; it does not transfer or record money.

- [Live app](https://splitease-devadharshini-s.vercel.app/)
- [API health](https://splitease-devadharshini-s.onrender.com/api/health)

The API uses Render's free tier. The first request after it has been idle can take about a minute. Wait for the health page to show `{"status":"ok"}`, then retry the app if needed.

## Stack and layout

- Repository root: React, TypeScript, Vite and Tailwind, deployed to Vercel.
- `server/`: Express, MongoDB Atlas with Mongoose, JWT authentication, and Node's built-in test runner, deployed to Render.

## Run locally

Use Node.js 22 and npm. In PowerShell, open two terminals from the repo root:

1. **Server:** `cd server`, `npm ci`, then `Copy-Item .env.example .env`. Set a valid `MONGO_URI`, a strong unique `JWT_SECRET`, and `CLIENT_URL=http://localhost:5173` in `server/.env`. Run `npm start`. If you use Atlas, use a test database and allow your development IP.
2. **Client:** `npm ci`, then `Copy-Item .env.example .env`. Keep `VITE_API_URL=http://localhost:5000` and run `npm run dev`. Open `http://localhost:5173`.
3. **Tests:** run `npm test --prefix server` from the repo root. Run `npm run typecheck` to check the frontend types.

On macOS/Linux, use `cp .env.example .env` in place of `Copy-Item .env.example .env`. Keep real `.env` files and all credentials out of Git. Email and password login works without Google sign-in; to enable Google, use the same OAuth client ID in `VITE_GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_ID` and configure the allowed origin in Google Cloud.

## Try a sample group

Register, create a group with Aman, Riya and Karan, then add ₹900 paid by Aman and ₹300 paid by Riya. Keep both expenses split across everyone. Open **Groups → Settle Up**. The total is ₹1,200. Karan pays Aman ₹400 and Riya pays Aman ₹100.

The server works in whole paise. It sums each member's fair share and assigns any leftover paise so the rounded shares still add up exactly. It then pairs the member who owes the most with the member who is owed the most until balances reach zero. A selected-member split from the expense form is preserved. The tests cover the four brief examples, fractional shares, and selected-member splits.

## API

`GET /api/health` reports whether the API is connected to MongoDB. `GET /api/groups/:id/settlements` returns `total`, `sharePerPerson`, `hasCustomSplits`, `balances` and `payments`. The group belongs to the authenticated account; an ID belonging to another account returns the same 404 as a missing group. Use each member's `share` in `balances` for the exact rounded amount. `sharePerPerson` is the rounded group average when some expenses use selected members.

## Deployment settings

- **Render:** root `server`; build `npm install`; start `npm start`. Set `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL` (the exact Vercel origin, no trailing slash). Use `/api/health` as the health check path.
- **Vercel:** Vite preset, repository root, `VITE_API_URL` set to the Render service URL without `/api`. Redeploy after changing this value.
- **Atlas:** Use a dedicated database user. Limit network access to the service's allowed outbound addresses where possible. If the internship setup uses `0.0.0.0/0`, require strong database credentials and keep the URI private.

## Screenshots

Captured locally with sample data.

### Groups

![SplitEasy's groups screen with a sample group](docs/groups.jpeg)

### Settle Up

![SplitEasy shows Karan and Riya's suggested payments to Aman](docs/settle-up.jpeg)
