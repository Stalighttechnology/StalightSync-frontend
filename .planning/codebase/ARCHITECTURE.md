# Architecture Overview

**Analysis Date:** 2026-05-04

## High-Level Design

The application follows a modular, feature-based React architecture designed for multi-role user experiences. It separates core infrastructure from specific business features and page-level orchestration.

## Core Patterns

### Routing & Layouts
- **Centralized Routing:** Managed in `src/App.tsx` using `react-router-dom`.
- **Role-Based Access:** Enforced via `ProtectedRoute` component wrapping routes.
- **Layout System:** Pages are wrapped in layouts (`src/layouts/`) specific to user roles (Student, Admin, Batch Admin, Company), providing consistent navigation and structure.

### State Management
- **Server State:** Handled by `@tanstack/react-query` for data fetching, caching, and synchronization with the backend API.
- **Client State:** Managed using standard React `useState` and `useMemo`.
- **Auth State:** Centralized in `src/context/AuthContext.tsx`, providing user profile and token information globally.

### API & Data Flow
- **Request Wrapper:** All API calls use a custom `authenticatedFetch` in `src/lib/api.ts` which handles token injection, deduplication, and automatic token refresh.
- **Data Persistence:** Uses a mix of `localStorage` for auth tokens and Firebase Firestore for real-time application data.

## Abstraction Layers

1. **Infrastructure (`src/firebase/`, `src/lib/`):** Low-level services and utility functions.
2. **Global Shared (`src/common/`, `src/components/`):** Reusable UI components and common logic.
3. **Features (`src/features/`):** Encapsulated business domains (Dashboard, Interview) containing their own components, charts, and tables.
4. **Pages (`src/pages/`):** High-level page components that compose features and shared components to form views.
5. **Layouts (`src/layouts/`):** High-level structural containers for different parts of the application.

## Key Entry Points

- `src/main.tsx`: App bootstrapper with providers.
- `src/App.tsx`: Routing definition and top-level structure.
- `src/context/AuthContext.tsx`: Authentication hub.

---

*Architecture analysis: 2026-05-04*
*Update when introducing new core patterns or architectural layers*
