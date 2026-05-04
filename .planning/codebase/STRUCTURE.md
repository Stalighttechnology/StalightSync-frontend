# Codebase Structure

**Analysis Date:** 2026-05-04

## Directory Layout

```text
src/
├── common/             # Shared UI wrappers and navbar components
├── components/         # Reusable UI primitives (often Radix-based)
├── constants/          # Global constants and configuration
├── context/            # React Context providers (Auth, etc.)
├── features/           # Feature-encapsulated modules
│   ├── dashboard/      # Dashboard feature (charts, tables)
│   └── interview/      # Interview feature components
├── firebase/           # Firebase configuration and client setup
├── forms/              # Common form components
├── hooks/              # Custom React hooks
├── layouts/            # Page layouts for different user roles
├── lib/                # Core libraries, utilities, and API client
├── pages/              # Page components grouped by role
│   ├── admin/          # Administrator pages
│   ├── auth/           # Login and Signup pages
│   ├── batch-admin/    # Batch Admin pages
│   ├── company/        # Company role pages
│   ├── public/         # Publicly accessible pages (Home, etc.)
│   └── student/        # Student dashboard and practice pages
├── routes/             # Routing-related components (ProtectedRoute)
├── types/              # Global TypeScript type definitions
├── App.tsx             # Main application component & routes
├── main.tsx            # Application entry point
└── index.css           # Global styles and Tailwind imports
```

## Key Locations

- **API Layer:** `src/lib/api.ts` - All network request logic.
- **Authentication:** `src/context/AuthContext.tsx` - Core auth state.
- **Routing:** `src/App.tsx` - Mapping of URLs to components.
- **Styling:** `tailwind.config.js` and `src/index.css`.

## Naming Conventions

- **Components:** PascalCase (e.g., `DashboardTab.tsx`).
- **Hooks:** camelCase with `use` prefix (e.g., `useAuth.ts`).
- **Utilities:** camelCase (e.g., `api.ts`).
- **Styles:** Mostly handled via Tailwind utility classes; custom CSS is minimal.

---

*Structure analysis: 2026-05-04*
*Update after significant directory reorganization*
