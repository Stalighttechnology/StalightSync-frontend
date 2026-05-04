# Coding Conventions

**Analysis Date:** 2026-05-04

## General Principles

- **TypeScript First:** All new code should be written in TypeScript with proper type definitions. Avoid `any` where possible.
- **Functional Components:** Prefer functional components with hooks over class components.
- **Utility-First Styling:** Use Tailwind CSS for styling. Avoid writing custom CSS in `.css` files unless absolutely necessary.

## Component Patterns

- **Separation of Concerns:** Complex features should be broken down into smaller, focused components within `src/features/`.
- **Props:** Use TypeScript interfaces to define component props.
- **UI Primitives:** Use Radix UI primitives for accessible components (select, dialog, dropdown, etc.).

## State Management

- **Server State:** Use `useQuery` and `useMutation` from `@tanstack/react-query` for all API-interacting state.
- **Form State:** Use `react-hook-form` for all forms, with `zod` for schema validation.

## API Usage

- **Centralized Client:** Always use `API.get`, `API.post`, or `authenticatedFetch` from `src/lib/api.ts`.
- **Error Handling:** API calls are wrapped to throw descriptive errors that can be caught by component-level error boundaries or toast notifications.

## File Organization

- Files should be colocated with their relevant module.
- Page components belong in `src/pages/`.
- Shared logic belongs in `src/lib/` or `src/hooks/`.

---

*Conventions analysis: 2026-05-04*
*Update as project standards evolve*
