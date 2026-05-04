# Testing Strategy

**Analysis Date:** 2026-05-04

## Current State

- **Automated Tests:** None. No testing framework (Jest, Vitest, Cypress, etc.) is currently configured in `package.json`.
- **Manual Testing:** Relies on developer verification during `npm run dev`.

## Recommended Approach

Given the tech stack (React 19 + Vite), the following testing strategy is recommended for the next phase:

### Unit & Integration Testing
- **Framework:** [Vitest](https://vitest.dev/) (fast, Vite-native).
- **Library:** [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) for component testing.
- **Focus:**
  - Logic in `src/lib/` (especially API and data transformation).
  - Custom hooks in `src/hooks/`.
  - Complex components in `src/features/`.

### End-to-End (E2E) Testing
- **Framework:** [Playwright](https://playwright.dev/).
- **Focus:**
  - Critical user flows (Login, Signup, Student Dashboard, Interview session).
  - Role-based access control.

### API Mocking
- **Tool:** [MSW (Mock Service Worker)](https://mswjs.io/).
- **Usage:** Mock backend API responses for consistent testing without a live backend.

## How to Verify Changes

Until automated tests are implemented, all changes must be verified manually:
1. Start the dev server: `npm run dev`.
2. Navigate to the relevant page.
3. Verify functionality across different user roles.
4. Check browser console for errors.

---

*Testing analysis: 2026-05-04*
*Update once testing infrastructure is initialized*
