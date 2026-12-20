# Creovia Simplified

A streamlined full-stack portfolio builder using React, Vite, Express, MongoDB Atlas, and Gemini AI. Features include account login/sign-up, one attractive, versatile default portfolio template, portfolio details and preview, AI About Me generation, AI project-description generation, back navigation, and print-to-PDF.

## Setup
1. In `backend`, run `npm install`.
2. Copy `.env.example` to `.env` and configure `MONGODB_URI`, a strong `JWT_SECRET`, and `GEMINI_API_KEY`.
3. Run `npm start` in `backend` (API on port 5000).
4. In `frontend`, run `npm install`, then `npm run dev`.
5. Open the Vite URL shown in the frontend terminal.

Keep your real `.env` file private and do not commit API keys or database credentials. AI generation requires a valid Gemini API key.
