# Technology Stack

**Analysis Date:** 2026-05-04

## Languages

**Primary:**
- TypeScript 5.6 - All application code and type definitions
- JavaScript - Configuration files (Tailwind, PostCSS)

## Runtime

**Environment:**
- Browser (Modern evergreen browsers)
- Node.js 22.x (Build-time environment for Vite)

**Package Manager:**
- npm 10.x
- Lockfile: `package-lock.json` present

## Frameworks

**Core:**
- React 19.0 - UI library
- Vite 5.4 - Build tool and development server

**Testing:**
- None detected (No automated test suite found)

**Build/Dev:**
- TypeScript 5.6 - Static type checking
- Tailwind CSS 3.4 - Utility-first styling
- PostCSS 8.5 - CSS transformation

## Key Dependencies

**Critical:**
- @tanstack/react-query 5.96 - Server state management and data fetching
- react-router-dom 6.14 - Client-side routing
- firebase 12.11 - Auth and real-time database
- axios 1.6 - HTTP client
- zod 4.3 - Schema validation for forms and API responses
- react-hook-form 7.72 - Form state management

**Infrastructure:**
- @radix-ui/react-* - Accessible UI primitives
- lucide-react 1.8 - Icon library
- recharts 3.8 - Data visualization
- sql.js 1.14 - In-browser SQLite engine

## Configuration

**Environment:**
- `.env` files (e.g., `VITE_API_URL`, `VITE_FIREBASE_API_KEY`)
- Environment variables accessed via `import.meta.env`

**Build:**
- `vite.config.ts` - Vite configuration
- `tsconfig.json` - TypeScript configuration
- `tailwind.config.js` - Tailwind CSS theme and content paths

## Platform Requirements

**Development:**
- Node.js installed
- npm installed

**Production:**
- Static site hosting (Vercel, Netlify, S3, etc.)
- Connects to backend API and Firebase services

---

*Stack analysis: 2026-05-04*
*Update after major dependency changes*
