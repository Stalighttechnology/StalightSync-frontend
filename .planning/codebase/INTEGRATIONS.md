# External Integrations

**Analysis Date:** 2026-05-04

## API Integrations

**Backend API:**
- **Endpoint:** `VITE_API_URL` (default: `http://localhost:8000/api`)
- **Usage:** Core business logic, user management, interview data, coding problems.
- **Client:** `src/lib/api.ts` (using `fetch` with `authenticatedFetch` wrapper).
- **Auth:** JWT Bearer tokens in `Authorization` header.

**Google AI SDK:**
- **Endpoint:** Google GenAI / Vertex AI.
- **Usage:** AI-powered interview feedback and coding assistance.
- **Client:** `@google/genai` and `@ai-sdk/google`.
- **Location:** `src/pages/student/InterviewGemini.tsx` (inferred).

## Database & Persistence

**Firebase Firestore:**
- **Usage:** Real-time data storage, user profiles, and application state.
- **Client:** `firebase/firestore`.
- **Location:** `src/firebase/client.ts`.

**SQL.js (Local):**
- **Usage:** In-browser SQLite execution for SQL practice problems.
- **Client:** `sql.js`.
- **Location:** `src/lib/sql-engine.ts`.

## Authentication Providers

**JWT Auth:**
- **Usage:** Custom JWT implementation for backend API access.
- **Storage:** `localStorage` (token, access_token, refresh_token).
- **Logic:** `src/context/AuthContext.tsx`.

**Firebase Auth:**
- **Usage:** Secondary authentication and user management.
- **Logic:** `src/firebase/client.ts`.

---

*Integrations analysis: 2026-05-04*
*Update when new external services are added*
