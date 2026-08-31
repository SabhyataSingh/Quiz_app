# Ultimate Quiz App — MERN Edition

A MongoDB + Express + React + Node.js migration of the original single-page
vanilla-JS quiz app. Same UI, same quiz flow, same bilingual (English/Hinglish)
questions, same timer/scoring/high-score behaviour — now backed by a real
database and a server-side Gemini integration.

## What changed from the original

- **Frontend**: the single `index.html` + `script.js` (708 lines of DOM
  manipulation) was rebuilt as a React + Vite app. Every `document.getElementById`,
  `innerHTML`, and manual event listener was replaced with React state,
  props, and hooks (`useState`, `useEffect`, `useMemo`).
- **Question bank**: the 74 hardcoded questions (kids/student/adult profiles ×
  8 categories, bilingual EN/HI) were extracted into `server/seed/questions_seed.json`
  and are now served from MongoDB via `Question` documents.
- **Gemini AI**: previously called directly from the browser with an API key
  hardcoded in `config.js` (a real, exposed key — see security note below).
  It now runs entirely on the Express server; the frontend only ever calls
  `POST /api/ai/generate-questions`.
- **High scores**: still kept in `localStorage` for instant UI feedback (as
  the original did), and every completed quiz is also persisted to MongoDB
  via `POST /api/quiz-attempts`, with `GET /api/leaderboard` to read them back.
- **Timer, scoring, shuffling, progress bar, sounds**: same logic, same
  Fisher-Yates shuffle, same "timeout ends the quiz" behaviour, same Tone.js
  sound effects — reimplemented with proper `useEffect` cleanup instead of
  global `setInterval` handles.

## ⚠️ Security note

The uploaded project's `config.js` contained a **live Gemini API key in plain
text**. That key was **not** copied anywhere in this new project. Treat it as
compromised and revoke/rotate it in Google AI Studio.

## Project structure

```
quiz-app/
├── client/                 React + Vite frontend
│   ├── src/
│   │   ├── components/     Navbar, IntroScreen, ProfileScreen, SettingsScreen,
│   │   │                   QuizScreen, QuestionCard, OptionButton, ProgressBar,
│   │   │                   ResultModal, Loader
│   │   ├── hooks/           useTimer, useSound
│   │   ├── services/api.js  all backend calls, centralized
│   │   ├── utils/shuffle.js Fisher-Yates shuffle
│   │   ├── App.jsx          screen/quiz state orchestration
│   │   ├── main.jsx
│   │   └── index.css        original style.css, unchanged
│   ├── package.json
│   └── vite.config.js       dev proxy: /api -> http://localhost:5000
│
├── server/                  Express + MongoDB backend
│   ├── config/db.js         Mongoose connection
│   ├── models/               Question.js, QuizAttempt.js
│   ├── controllers/          questionController, quizAttemptController, aiController
│   ├── routes/                questionRoutes, quizAttemptRoutes, leaderboardRoutes, aiRoutes, healthRoutes
│   ├── services/geminiService.js   Gemini prompt building, retry/backoff, output validation
│   ├── middleware/errorHandler.js  centralized 404 + error JSON responses
│   ├── seed/                 questions_seed.json (74 questions) + seed.js
│   ├── server.js
│   └── package.json
│
├── package.json              root scripts (run client+server together)
├── .env.example
└── .gitignore
```

## API endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | server + DB connection status |
| GET | `/api/questions?profile=&category=&difficulty=&count=` | filtered, shuffled question set |
| GET | `/api/questions/:id` | single question |
| GET | `/api/questions/category/:category?profile=&difficulty=` | questions in one category |
| GET | `/api/questions/categories/:profile` | distinct category list for a profile |
| POST | `/api/questions` | add a question |
| POST | `/api/quiz-attempts` | save a completed quiz attempt |
| GET | `/api/leaderboard?profile=&category=&limit=` | top scores |
| POST | `/api/ai/generate-questions` | Gemini-generated quiz (server-side key) |

## Install

```bash
npm run install:all
```

(equivalent to running `npm install` in both `client/` and `server/`)

## Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:

```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
CLIENT_ORIGIN=http://localhost:5173
```

`client/.env` normally needs no changes — `VITE_API_URL=/api` works with the
Vite dev proxy and with same-origin production deployments.

## Seed the database

Loads the original 74 questions into MongoDB:

```bash
npm run seed
```

## Run

Both together, from the project root:

```bash
npm run dev
```

Or separately:

```bash
cd server && npm run dev     # http://localhost:5000
cd client && npm run dev     # http://localhost:5173
```

## Build for production

```bash
npm run build
```

Outputs static files to `client/dist/` — serve with any static host, pointed
at the deployed Express API.

## Known limitations

- The AI-generated question endpoint does not persist to MongoDB by default
  (pass `"persist": true` in the request body to save generated questions
  alongside the seeded ones).
- No authentication/user accounts — the original app didn't have any, so
  `QuizAttempt.playerName` defaults to `"Guest"`.
- Not tested against a live MongoDB instance in this environment (no network
  access to provision one here) — run `npm run seed` against your own
  MongoDB Atlas/local instance to verify end-to-end. Server boot, routing,
  error handling, and Mongoose schema validation were all verified directly.
