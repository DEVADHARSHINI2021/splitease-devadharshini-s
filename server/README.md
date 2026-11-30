# SplitEasy server

Express + MongoDB (Mongoose) API with JWT login. See the root README for the full API table and Postman steps.

1. `npm install`
2. Copy `.env.example` to `.env`, set `MONGO_URI` and `JWT_SECRET` (and `GOOGLE_CLIENT_ID` if you use Google sign-in)
3. `npm start` (http://localhost:5000)

Never commit `.env`.
