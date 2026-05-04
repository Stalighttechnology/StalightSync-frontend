# Technical Concerns

**Analysis Date:** 2026-05-04

## Critical Concerns

### Testing Coverage
- **Issue:** Zero automated tests detected.
- **Risk:** High. Regressions are likely when refactoring or adding features, especially with complex role-based logic.
- **Mitigation:** Initialize Vitest/Playwright and start adding tests for core modules (`src/lib/api.ts`, `src/context/AuthContext.tsx`).

### Static Data Bloat
- **Issue:** `src/lib/sql-data.ts` (175KB) and `src/lib/problems-data.ts` (50KB) contain massive amounts of static data.
- **Risk:** Increases bundle size and initial load time. Makes data management difficult.
- **Mitigation:** Move static data to JSON files in `public/` and fetch them asynchronously, or migrate to a proper backend database.

## Technical Debt

### Hardcoded API Defaults
- **Issue:** `src/lib/api.ts` has a hardcoded fallback to `http://localhost:8000/api`.
- **Risk:** Potential configuration errors in staging/production environments.
- **Mitigation:** Ensure all API base URLs are strictly driven by environment variables with no hardcoded local fallbacks in the code.

### Role-Based Complexity
- **Issue:** Four distinct user roles (Student, Admin, Batch Admin, Company) are managed in a single frontend project.
- **Risk:** `App.tsx` and layouts are becoming large and complex. Potential for "leaky" logic between roles.
- **Mitigation:** Consider splitting into sub-apps or using more aggressive code-splitting for role-specific routes.

## Known Issues

- **Firebase Initialization:** `src/firebase/client.ts` has a `try-catch` that skips initialization if config is missing. While safe, it might lead to silent failures in features depending on Firebase.

---

*Concerns analysis: 2026-05-04*
*Update as issues are resolved or new ones emerge*
