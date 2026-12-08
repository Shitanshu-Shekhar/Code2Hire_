# Code2Hire – Campus Placement Interview Preparation Guide (40 Q&A)

This guide contains 40 technical and architectural questions and answers grounded directly in the **Code2Hire** codebase (`client/` and `server/`), prepared for software engineering campus placement interviews (including Wissen Technology).

---

### 1. Architecture & Technology Choices

**Q1. Why did you choose React.js with Vite for the frontend?**  
React provides a component-driven architecture where reusable design primitives (`Button`, `Card`, `Badge`, `Modal`, `ProgressBar`) compose cleanly across pages like `DsaTrackerPage` and `MockInterviewPage`. Vite offers near-instant HMR during development, native ES module bundling, and a clean `/api` dev proxy (`client/vite.config.js`) that avoids CORS friction locally.

**Q2. Why did you choose Node.js and Express.js for the backend?**  
Code2Hire is I/O-heavy: it coordinates MongoDB queries, multipart PDF uploads, external contest API calls, and Gemini AI requests. Node.js's non-blocking event loop handles concurrent I/O efficiently, and Express provides clean middleware composition (`helmet`, `cors`, `rateLimit`, `protect`, `validateRequest`, `errorHandler`).

**Q3. How is the backend structured and why did you separate routes, controllers, services, and models?**  
In `server/src/`, `routes/` define endpoints and middleware chains; `validators/` enforce request shape; `controllers/` parse HTTP input and format responses; `services/` encapsulate business logic (`aiService.js`, `pdfService.js`, `dashboardService.js`, `contestService.js`, `authService.js`); and `models/` define Mongoose schemas and indexes. This keeps HTTP concerns decoupled from business logic and makes unit/integration testing straightforward.

**Q4. Why did you choose MongoDB and Mongoose instead of a relational SQL database here?**  
Documents like `ResumeAnalysis` (variable arrays of `weakBulletPoints`, `skillsDetected`, `recommendations`), `Company` (nested `technicalConcepts`, `dsaQuestions`, `checklistItems`), and `InterviewSession` (`summary.breakdown`) map naturally to MongoDB documents without complex multi-table joins, while Mongoose enforces strict schemas, enums, and compound indexes.

**Q5. How does the frontend communicate with the backend?**  
`client/src/services/api.js` creates a configured Axios instance with `baseURL: import.meta.env.VITE_API_URL || '/api'`, a 60-second timeout (to accommodate PDF parsing and Gemini responses), a request interceptor that injects `Authorization: Bearer <token>`, and a response interceptor that normalizes `response.data` and extracts structured backend error messages.

---

### 2. Authentication & Security

**Q6. How does JWT authentication work end-to-end in Code2Hire?**  
Upon `POST /api/auth/register` or `POST /api/auth/login`, `authService.js` verifies credentials and signs a JWT with `jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn })`. The frontend stores the token in `localStorage` (`code2hire_token`), sends it via `Authorization: Bearer <token>`, and `middleware/auth.js` (`protect`) verifies the signature, fetches the user, and attaches `req.user`.

**Q7. How are passwords stored and verified safely?**  
Plaintext passwords are never stored or returned. `authService.js` hashes passwords with `bcryptjs` using `SALT_ROUNDS = 12`. In `User.js`, `passwordHash` has `select: false`, so normal queries omit it. Only `loginStudent` explicitly calls `.select('+passwordHash')` to run `bcrypt.compare`.

**Q8. How do you handle duplicate email registration?**  
Both `authService.registerStudent` (checking `User.findOne({ email: normalizedEmail })`) and the centralized `errorHandler.js` (catching MongoDB duplicate key code `11000`) return HTTP `409 Conflict` with a clean error message.

**Q9. How does logout work with stateless JWTs?**  
Because JWTs are stateless, `POST /api/auth/logout` responds `200 OK`, and `AuthContext.jsx` executes `clearSession()`, removing `code2hire_token` from `localStorage` and resetting `user` and `token` React state so `ProtectedRoute` redirects immediately to `/login`.

**Q10. How do you prevent one student from accessing or modifying another student's data?**  
Every protected query and mutation scopes by `req.user._id` from the verified JWT—for example, `UserProgress.find({ userId })`, `ResumeAnalysis.findOne({ _id: req.params.id, userId: req.user._id })`, and `InterviewSession.findOne({ _id: sessionId, userId })`. User IDs are never trusted from the request body.

**Q11. What security middleware and protections are configured in Express?**  
`app.js` applies `helmet()` for security headers, strict origin-checked `cors()`, `express.json({ limit: '1mb' })` to prevent large payload DoS, and three `express-rate-limit` tiers (`apiLimiter`: 300/15m, `authLimiter`: 30/15m, `aiLimiter`: 40/15m).

**Q12. How do you prevent secret leakage in error responses and repositories?**  
API keys (`GEMINI_API_KEY`, `JWT_SECRET`, `MONGODB_URI`) live in `server/.env`, which is gitignored. `errorHandler.js` strips stack traces and internal error details for `statusCode >= 500` when `NODE_ENV === 'production'`.

---

### 3. Database Design & Indexing

**Q13. Why does `UserProgress` use a separate collection instead of embedding solved questions inside `User`?**  
Embedding unbounded arrays inside `User` bloats the user document as the question catalog grows and makes cross-filtering or sorting by `solvedAt` awkward. A separate `UserProgress` collection with a unique compound index `{ userId: 1, questionId: 1 }` prevents duplicate progress rows and supports fast queries on `{ userId: 1, status: 1, solvedAt: -1 }`.

**Q14. How do `Bookmark` indexes enforce uniqueness across two different item types?**  
A bookmark references either `questionId` or `companyId`. `Bookmark.js` defines two partial unique indexes: `{ userId: 1, questionId: 1 }` with `partialFilterExpression: { questionId: { $type: 'objectId' } }` and `{ userId: 1, companyId: 1 }` with `partialFilterExpression: { companyId: { $type: 'objectId' } }`, preventing `null` collisions.

**Q15. How is `CodingActivity` modeled to compute streaks accurately?**  
`CodingActivity` stores one document per `(userId, date)` where `date` is a `YYYY-MM-DD` UTC string, indexed uniquely on `{ userId: 1, date: 1 }`. `activityService.recordCodingActivity` uses atomic `$inc` with `upsert: true` whenever a user solves a question (transitioning `pending -> solved`), analyzes a resume, or completes a mock interview.

**Q16. How does `streak.js` calculate `currentStreak`?**  
`computeCurrentStreak` builds a `Set` of active `YYYY-MM-DD` strings where `totalActions > 0`. It checks whether today or yesterday exists in the set; if neither exists, streak is `0`. Otherwise, it walks backwards day-by-day in UTC until a gap is encountered.

**Q17. How do you prevent double-counting a user's streak if they toggle a question off and on or update notes?**  
In `progressController.js`, we compare `wasSolved = existing?.status === 'solved'` against `nextStatus`. `recordCodingActivity(userId, 'questionsSolvedCount', 1)` only runs when `!wasSolved && nextStatus === 'solved'`. Editing notes or URLs on an already-solved question does not inflate activity counts.

**Q18. How is pagination implemented in the DSA Tracker?**  
`questionController.js` accepts `page` and `limit` (clamped `1..100`), merges filtered `DSAQuestion` documents with the user's `UserProgress` and `Bookmark` maps, applies the `solved`/`pending` status filter, slices the page, and returns `{ questions, pagination: { page, limit, total, totalPages }, summary }`.

---

### 4. AI Integration & PDF Processing

**Q19. Why must Gemini API calls go through the backend rather than directly from React?**  
Calling Gemini from React would expose `GEMINI_API_KEY` in the client bundle where any user could extract and abuse it. Routing through Express keeps the key server-side, enforces JWT auth and `aiLimiter`, validates inputs, and persists AI outputs directly to MongoDB.

**Q20. How is text extracted from uploaded PDF resumes?**  
`middleware/upload.js` uses `multer.memoryStorage()` with a `5 MB` file size limit and `.pdf` MIME/extension filter. `pdfService.js` verifies the `%PDF-` magic header bytes (`buffer.subarray(0, 5)`), passes an unpooled `new Uint8Array(buffer)` to `pdf-parse`, normalizes whitespace, and rejects scanned/empty PDFs with fewer than 40 extracted characters (`400 Bad Request`).

**Q21. What bug did you uncover with `pdf-parse` on Node.js small buffers?**  
Node.js allocates small `Buffer`s (<4 KB) from an internal 8 KB slab pool (`buffer.byteOffset > 0`). Because `pdf-parse`'s bundled `pdf.js v1.10.100` reads `.buffer` without offsetting by `.byteOffset`, small PDFs failed with `bad XRef entry`. Passing `new Uint8Array(buffer)` copies the bytes into a fresh `ArrayBuffer` with `byteOffset === 0`, resolving it completely.

**Q22. How do you ensure Gemini returns structured JSON instead of conversational prose?**  
`aiService.js` passes `config: { responseMimeType: 'application/json', temperature: 0.3 }` to `@google/genai`, specifies the exact JSON schema in the prompt, strips accidental markdown code fences in `parseJsonResponse`, and normalizes/clamps every field (`clampScore`, `normalizeStringArray`) before saving to Mongoose.

**Q23. How do you handle AI API failures or missing API keys?**  
We never fabricate fake AI outputs. If `GEMINI_API_KEY` is missing, `getGeminiClient()` throws `ApiError(503)`. Upstream rate limits (`429`) return `429`, and invalid JSON or network failures throw `502 Bad Gateway`. The frontend catches and displays these errors clearly in an alert banner.

**Q24. Why does the Resume Analyzer include a compatibility score disclaimer?**  
Real employer ATS systems use proprietary keyword, boolean, and parsing rules. Presenting an LLM score as an "official ATS score" would be misleading, so `ResumeAnalysis` stores and renders `scoreDisclaimer` stating it is an AI-generated compatibility estimate.

**Q25. How does the multi-turn AI Mock Interview maintain state across questions?**  
`InterviewSession` stores configuration (`jobRole`, `experienceLevel`, `difficulty`, `category`, `totalQuestions`, `currentQuestionIndex`, `status`) and `InterviewAnswer` stores each question (`questionNumber`, `questionText`, `expectedKeyPoints`, `answerText`, `evaluation`). On each `POST /api/interviews/:sessionId/answer`, previously asked questions are passed in the prompt so Gemini avoids repeating questions, and when `questionNumber === totalQuestions`, a final summary is generated and persisted.

---

### 5. Dashboard, Companies & Contests

**Q26. How does `dashboardService.js` compute metrics for a brand-new user?**  
Every metric queries MongoDB for `req.user._id`. A new user has zero `UserProgress`, `CompanyProgress`, `InterviewSession`, `ResumeAnalysis`, and `CodingActivity` rows, so all counters, streaks, and progress percentages accurately return `0`, and `DashboardPage.jsx` displays onboarding empty states.

**Q27. How is overall preparation progress calculated?**  
`dashboardService.js` computes a weighted percentage: 60% based on `totalSolved / totalCatalog` DSA questions and 40% based on `completedChecklistItems / totalChecklistItems` across the 8 company preparation tracks.

**Q28. How do you ensure company preparation guides stay honest and accurate?**  
Each `Company` document contains a `verificationNote`, and individual `technicalConcepts` and `dsaQuestions` items carry a `sourceType` (`'verified'` vs `'community'`). The UI renders distinct badges (`Verified Info` vs `Community Report`) so candidates know what comes from official company documentation versus community interview experiences.

**Q29. How does the Contest Calendar avoid fabricating contest data?**  
`contestService.js` queries public endpoints for Codeforces (`codeforces.com/api/contest.list`), LeetCode (`leetcode.com/graphql`), and CodeChef (`codechef.com/api/list/contests/all`) using `Promise.allSettled` with 6-second timeouts and a 15-minute in-memory TTL cache. If an upstream API fails, `sources` marks that platform `'unavailable'` and omits fabricated entries.

**Q30. How does the live countdown work on the Contest Calendar page?**  
`ContestsPage.jsx` stores the ISO `startTime` from the API and updates a `nowMs` state every 1000 ms via `setInterval` (cleaned up on unmount) to compute days, hours, minutes, and seconds remaining.

---

### 6. Frontend Engineering & Design System

**Q31. How did you implement Light and Dark themes cleanly?**  
`client/src/index.css` defines CSS custom properties (`--surface`, `--surface-secondary`, `--border`, `--ink`, `--ink-secondary`, `--accent`) on `:root` and overrides them under `.dark`. `tailwind.config.js` maps semantic utility colors (`bg-surface`, `text-ink`, `border-border`) to those CSS variables, and `ThemeContext.jsx` persists the preference in `localStorage` and toggles the `.dark` class on `<html>`.

**Q32. How do `ProtectedRoute` and `AuthContext` prevent a flash of `/login` on page refresh?**  
When a token exists in `localStorage`, `AuthContext` initializes `loading` to `true` and calls `GET /api/auth/me`. `ProtectedRoute` renders a loading state until `/me` resolves, only redirecting to `/login` if authentication fails or no token is present.

**Q33. Why did you build reusable UI primitives (`Button`, `Card`, `Modal`, `Input`, `Select`) instead of styling inline everywhere?**  
Centralizing UI primitives guarantees consistent borders, focus rings, disabled states, spacing, and dark-mode contrast across all 12 pages while eliminating duplicated Tailwind class strings.

**Q34. How does the DSA Tracker modal handle optimistic vs confirmed updates?**  
Quick checkbox toggles send `PUT /api/progress/:questionId` and update the row + summary counts from the confirmed API response. Saving notes and `solutionUrl` uses a controlled `Modal` with URL validation and refreshes the list on success.

**Q35. How are Recharts charts styled to adapt automatically to Light and Dark themes?**  
In `DashboardPage.jsx` and `AnalyticsPage.jsx`, chart axes, grid strokes, bars, and tooltips reference CSS variables (`var(--ink)`, `var(--border)`, `var(--surface)`) directly so switching themes updates charts immediately without re-mounting.

---

### 7. Testing, Error Handling & Deployment

**Q36. How did you test the backend API and database persistence without polluting a production database?**  
`server/tests/auth.test.js` and `server/tests/api.integration.test.js` use Node's native `node:test` runner, `supertest`, and `mongodb-memory-server` to spin up an isolated in-memory MongoDB instance per test suite, clearing collections between test cases.

**Q37. How did you test the AI Resume Analyzer and Mock Interview endpoints deterministically?**  
`aiService.js` exposes `setAiJsonGeneratorForTesting(fn)`. Tests verify both the real `503` error path when `GEMINI_API_KEY` is absent and the full PDF-extraction -> prompt -> Mongoose-persistence -> retrieval lifecycle using a deterministic JSON generator stub.

**Q38. What centralized error cases does `errorHandler.js` normalize?**  
It translates operational `ApiError` instances, Mongoose `ValidationError` (`400`), MongoDB duplicate key `11000` (`409`), Mongoose `CastError` (`400`), `MulterError` file-size violations (`400`), and `JsonWebTokenError`/`TokenExpiredError` (`401`) into a uniform `{ success: false, message, details? }` JSON contract.

**Q39. Why is `client/vercel.json` needed for deploying a React Router SPA to Vercel?**  
Direct visits or browser refreshes on nested routes like `/dsa` or `/companies/wissen-technology` hit Vercel's static CDN. Without the rewrite rule `"source": "/(.*)" -> "/index.html"`, Vercel would return a `404` before React Router boots.

**Q40. What challenges did you face while building Code2Hire and how did you resolve them?**  
Three notable engineering challenges:
1. Fixing `pdf-parse` failing with `bad XRef entry` on small buffers due to Node's pooled `Buffer` `byteOffset` by passing `new Uint8Array(buffer)`.
2. Keeping dashboard analytics 100% honest (zero synthetic data, non-duplicative activity logging when toggling DSA status, and transparent contest source status).
3. Structuring multi-turn AI mock interviews so state, rubric scores, and final summaries persist reliably in MongoDB across reloads.
