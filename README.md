# Code2Hire – AI-Powered Placement Preparation Platform

**Tagline:** Prepare Smart. Practice Better. Get Hired.  
**Developer:** Shitanshu Shekhar

Code2Hire is a full-stack SaaS placement preparation platform built for software engineering students preparing for internships and full-time campus roles. It unifies curated DSA tracking, company-specific preparation tracks, live coding contest schedules, PDF resume analysis, and multi-turn AI mock interviews under a single JWT-authenticated workspace backed by MongoDB and Gemini AI.

---

## Problem Statement

Campus placement preparation is often fragmented across disconnected spreadsheets, static problem lists, scattered personal notes, and generic interview blogs. Students lack:
1. A unified, persistent workspace where progress starts accurately from zero and reflects real effort.
2. Context-aware resume feedback grounded in the exact text of their PDF resume and target job description.
3. Structured mock interview practice across core CS and engineering tracks with rubric-based evaluation and saved session history.

Code2Hire solves this by providing a modular MERN + Gemini AI platform with strict data persistence, per-user isolation, and developer-focused UX.

---

## Features

- **Public Landing Page**: Minimal developer SaaS landing page with live UI previews, feature breakdown, workflow overview, and direct entry into registration/login.
- **JWT Authentication & Private Workspaces**: Student registration, login, logout, bcrypt password hashing (`12` salt rounds), protected routes, duplicate email conflict handling (`409`), and profile management.
- **Student Dashboard & Analytics**: Real-time aggregations from MongoDB for solved DSA counts, Easy/Medium/Hard distribution, 15-topic mastery, daily streak calculation, 7-day coding activity, company checklist progress, and recent AI sessions.
- **DSA Tracker**: 45 curated placement problems across 15 topics (*Arrays, Strings, Linked Lists, Stack, Queue, Binary Trees, BST, Graphs, Dynamic Programming, Greedy, Recursion, Hashing, Sliding Window, Two Pointers, Heap*) with search, multi-filter, pagination, completion dates, solution URLs, personal notes, and bookmarks.
- **Company-Wise Preparation**: Dedicated tracks for *Wissen Technology, Amazon, Microsoft, Google, Accenture, Infosys, TCS, and Cognizant*, clearly separating verified public information from community-contributed interview reports.
- **AI Resume Analyzer**: Upload a PDF resume (up to 5 MB), extract text on the backend via `pdf-parse`, evaluate against a target job title and optional job description via Gemini AI, and store structured reports (clearly labeled as an AI-generated compatibility estimate, not an official ATS score).
- **AI Mock Interview**: Multi-turn interviews across 9 categories (*Java, DSA, MERN Stack, DBMS, Operating Systems, Computer Networks, OOP, HR, Behavioral*) with per-question rubric evaluation (Technical Accuracy, Explanation Quality, Communication Clarity, Completeness) and final session summary persistence.
- **Coding Contest Calendar**: Live upcoming contests fetched from LeetCode, Codeforces, and CodeChef public endpoints with 15-minute TTL caching, live countdowns, and transparent source health badges.
- **Light & Dark Theme**: Default light developer aesthetic with a persistent dark theme toggle.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts |
| Backend | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `express-rate-limit`, `helmet`, `multer`, `pdf-parse` |
| Database | MongoDB / MongoDB Atlas (with `mongodb-memory-server` for isolated automated tests) |
| AI Integration | Google Gemini API (`@google/genai`) invoked exclusively from backend services |
| Deployment | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## Architecture Diagram

```
+-----------------------+         HTTPS / JSON / Multipart         +---------------------------+
|   React + Vite SPA    | ---------------------------------------> |   Express.js REST API     |
|  (Vercel / Port 5173) | <--------------------------------------- |   (Render / Port 5000)    |
+-----------------------+    JWT Bearer Token + CORS + Rate Limit  +-------------+-------------+
                                                                                 |
                          +------------------------------------------------------+----------------------+
                          |                                                      |                      |
                          v                                                      v                      v
               +---------------------+                                +--------------------+   +--------------------+
               |   MongoDB Atlas     |                                |  Google Gemini API |   | Contest Public APIs|
               | (10 Mongoose Models)|                                | (@google/genai)    |   | LC / CF / CodeChef |
               +---------------------+                                +--------------------+   +--------------------+
```

---

## Folder Structure

```text
Code2Hire/
├── package.json
├── render.yaml
├── README.md
├── INTERVIEW_PREPARATION.md
├── client/
│   ├── vercel.json
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── context/          # AuthContext, ThemeContext
│       ├── services/         # Axios instance & domain API clients
│       ├── components/
│       │   ├── ui/           # Button, Card, Badge, Input, Select, Textarea, Modal, ProgressBar, EmptyState
│       │   └── layout/       # AppShell, PublicNavbar, Footer, ProtectedRoute
│       └── pages/            # Landing, Login, Register, Dashboard, DSA, Companies, Resume, Interview, Contests, Analytics, Bookmarks, Profile
└── server/
    ├── .env.example
    ├── package.json
    ├── tests/
    │   ├── auth.test.js
    │   └── api.integration.test.js
    └── src/
        ├── app.js
        ├── server.js
        ├── config/           # env.js, db.js
        ├── models/           # 10 Mongoose schemas
        ├── middleware/       # auth, errorHandler, rateLimiter, upload, validate
        ├── validators/       # express-validator chains
        ├── services/         # aiService, pdfService, contestService, dashboardService, authService, activityService
        ├── controllers/      # Route handlers
        ├── routes/           # Express routers
        ├── seed/             # Curated DSA questions & 8 companies
        └── utils/            # ApiError, asyncHandler, streak helpers
```

---

## Database Schema (10 Collections)

1. **`User`**: `name`, `email` (unique), `passwordHash` (`select: false`), `college`, `degree`, `graduationYear`, `targetRole`, `technicalSkills[]`, `githubUrl`, `linkedinUrl`.
2. **`DSAQuestion`**: `title`, `slug` (unique), `topic` (15 enum values), `difficulty` (`Easy | Medium | Hard`), `platform`, `problemUrl`, `companyTags[]`, `order`. Indexed on `{ topic, difficulty, order }` and text index.
3. **`UserProgress`**: `userId` (ref `User`), `questionId` (ref `DSAQuestion`), `status` (`pending | solved`), `solutionUrl`, `notes`, `solvedAt`. Unique compound index `{ userId, questionId }`.
4. **`Company`**: `name`, `slug` (unique), `overview`, `roleFocus`, `officialCareersUrl`, `verificationNote`, `interviewTopics[]`, `technicalConcepts[]` (tagged `verified` or `community`), `dsaQuestions[]`, `checklistItems[]`.
5. **`CompanyProgress`**: `userId` (ref `User`), `companyId` (ref `Company`), `completedChecklistIds[]`, `notes`. Unique compound index `{ userId, companyId }`.
6. **`ResumeAnalysis`**: `userId` (ref `User`), `fileName`, `targetRole`, `jobDescription`, `extractedTextPreview`, `compatibilityScore` (0–100), `scoreDisclaimer`, `skillsDetected[]`, `missingSkills[]`, `projectFeedback[]`, `experienceFeedback[]`, `educationFeedback[]`, `weakBulletPoints[]`, `recommendations[]`, `targetJobImprovements[]`, `modelUsed`.
7. **`InterviewSession`**: `userId` (ref `User`), `jobRole`, `experienceLevel`, `difficulty`, `category` (9 enum values), `status` (`in_progress | completed`), `totalQuestions`, `currentQuestionIndex`, `overallScore`, `summary`.
8. **`InterviewAnswer`**: `sessionId` (ref `InterviewSession`), `userId` (ref `User`), `questionNumber`, `questionText`, `expectedKeyPoints[]`, `answerText`, `evaluation` (`technicalAccuracy`, `explanationQuality`, `communicationClarity`, `completeness`, `overallScore`, `feedback`, `areasForImprovement`, `idealAnswerOutline`), `answeredAt`.
9. **`CodingActivity`**: `userId` (ref `User`), `date` (`YYYY-MM-DD`), `questionsSolvedCount`, `interviewsCompletedCount`, `resumeAnalysesCount`, `totalActions`. Unique compound index `{ userId, date }`.
10. **`Bookmark`**: `userId` (ref `User`), `itemType` (`question | company`), `questionId` (ref `DSAQuestion`), `companyId` (ref `Company`), `note`. Partial unique indexes per user + item.

---

## API Documentation

Base URL: `/api` (protected routes require `Authorization: Bearer <token>`)

### Health & Auth (`/api/health`, `/api/auth`)
- `GET /api/health` – Server and MongoDB connection health check.
- `POST /api/auth/register` – Register student account (`201`).
- `POST /api/auth/login` – Authenticate and receive JWT (`200`).
- `GET /api/auth/me` – Fetch current authenticated user (`200`, protected).
- `POST /api/auth/logout` – Logout endpoint (`200`, protected).

### Users & Dashboard (`/api/users`, `/api/dashboard`)
- `GET /api/users/profile` – Get authenticated student profile.
- `PUT /api/users/profile` – Update profile fields, skills, and social URLs.
- `GET /api/dashboard` – Aggregate real-time dashboard stats, charts, streaks, and recent activity.

### DSA Tracker & Bookmarks (`/api/questions`, `/api/progress`, `/api/bookmarks`)
- `GET /api/questions?search=&topic=&difficulty=&status=&page=1&limit=15` – Paginated DSA catalog merged with user progress.
- `PUT /api/progress/:questionId` – Mark question `solved` or `pending`, save `solutionUrl` and `notes`.
- `GET /api/bookmarks` – List saved question/company bookmarks.
- `POST /api/bookmarks/toggle` – Add or remove bookmark for `question` or `company`.
- `DELETE /api/bookmarks/:id` – Delete bookmark by ID.

### Companies & Contests (`/api/companies`, `/api/contests`)
- `GET /api/companies` – List all 8 company tracks with user completion progress.
- `GET /api/companies/:slug` – Get full company guide and personal checklist state.
- `PUT /api/companies/:slug/progress` – Update completed checklist IDs and personal notes.
- `GET /api/contests?platform=&refresh=` – Fetch live upcoming contests from LeetCode, Codeforces, and CodeChef.

### AI Resume Analyzer (`/api/resume`)
- `POST /api/resume/analyze` – Multipart PDF upload (`resume`), `targetRole`, optional `jobDescription`. Extracts PDF text and stores structured Gemini AI report.
- `GET /api/resume` – List saved resume analyses for current user.
- `GET /api/resume/:id` – Get single saved analysis report.
- `DELETE /api/resume/:id` – Delete a saved report.

### AI Mock Interview (`/api/interviews`)
- `GET /api/interviews/meta` – List valid categories, experience levels, and difficulty options.
- `POST /api/interviews/start` – Create a session and generate Question 1 via Gemini AI.
- `GET /api/interviews` – List user's past and active sessions.
- `GET /api/interviews/:sessionId` – Fetch session details and all Q&A evaluations.
- `POST /api/interviews/:sessionId/answer` – Submit answer, persist AI evaluation, and either generate next question or finalize the session summary.
- `DELETE /api/interviews/:sessionId` – Delete an interview session and its answers.

---

## Authentication Flow

1. On `POST /api/auth/register`, input is validated via `express-validator`, duplicate email returns `409`, password is hashed with `bcryptjs` (`12` rounds), and a signed JWT (`sub: user._id`, `expiresIn: 7d`) is returned.
2. The React `AuthContext` stores the token in `localStorage` (`code2hire_token`), attaches it automatically via an Axios request interceptor, and validates session state on app boot with `GET /api/auth/me`.
3. Every protected route passes through `protect` middleware, which verifies the JWT signature and loads the student record so all queries are scoped to `req.user._id`.

---

## AI Integration Flow

1. **PDF Resume Analysis**: `multer` buffers the uploaded file in memory (5 MB max, `.pdf` MIME check) -> `pdfService.js` verifies `%PDF-` magic bytes and extracts text via `pdf-parse` -> `aiService.js` sends a structured JSON prompt to Gemini (`@google/genai`) -> response is parsed, normalized, saved to `ResumeAnalysis`, and returned to the frontend.
2. **Mock Interview**: `interviewController` tracks state in `InterviewSession` and `InterviewAnswer`. Each turn calls `aiService.js` with prior questions to avoid repetition, evaluates the student's response across four 0–10 rubric dimensions, and generates a final summary when the last question is answered.
3. **Failure Handling**: Missing API keys return `503 Service Unavailable`; upstream rate limits return `429`; malformed JSON or upstream failures return `502` without fabricating synthetic AI results.

---

## Environment Setup

### 1. Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your credentials:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/code2hire?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

### 2. Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Install & Run Locally
```bash
npm --prefix server install
npm --prefix client install

# Optional manual seed (also runs automatically on server startup)
npm run seed

# Terminal 1: Start backend API
npm run dev:server

# Terminal 2: Start frontend Vite dev server
npm run dev:client
```

### 4. Run Automated Tests
```bash
# Backend integration tests (uses isolated mongodb-memory-server)
npm run test:server

# Frontend production build verification
npm run build:client
```

---

## Deployment Instructions

### Database (MongoDB Atlas)
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user and allow network access (or Render outbound IPs / `0.0.0.0/0` with strong credentials).
3. Copy the SRV connection string into `MONGODB_URI`.

### Backend (Render)
1. Create a new **Web Service** on Render connected to this repository (or use `render.yaml`).
2. Set **Root Directory** to `server`, **Build Command** to `npm install`, **Start Command** to `npm start`.
3. Configure environment variables (`NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=https://your-vercel-domain.vercel.app`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`).
4. Health check path: `/api/health`.

### Frontend (Vercel)
1. Import the repository into Vercel and set **Root Directory** to `client`.
2. Framework preset: **Vite** (`npm run build`, output directory `dist`).
3. `client/vercel.json` is pre-configured for SPA client-side routing rewrites.
4. Set environment variable `VITE_API_URL=https://your-render-service.onrender.com/api`.
