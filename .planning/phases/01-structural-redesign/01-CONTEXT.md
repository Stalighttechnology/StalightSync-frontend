# Phase 01: Structural Redesign - Context

**Gathered**: 2026-05-04
**Status**: Ready for planning

<domain>
## Phase Boundary
Restructure the project source code into a role-based architecture. Move common layout elements to shared folders and organize role-specific features into their own modules.

</domain>

<decisions>
## Implementation Decisions

### Directory Structure
- Follow the reference structure: `src/components/[role]`.
- Create `src/components/common` for shared UI like navbars and sidebars.
- Create `src/components/ui` for base primitives (buttons, etc.).

### Layout
- Implement a single `DashboardLayout.tsx` in `src/components/common`.
- The layout will accept `Sidebar` and `Navbar` as components or render them based on role.

### Role Mapping
- Roles: `admin`, `student`, `batch-admin`, `company`.
- `auth`: Handle authentication pages in `src/components/auth`.

### Refactoring
- Move existing sidebars from `src/common/sidebar/` to `src/components/common/`.
- Move existing navbars from `src/common/navbar/` to `src/components/common/`.

</decisions>

<canonical_refs>
## Canonical References
- [Reference Structure Provided by User]

</canonical_refs>

---
*Phase: 01-structural-redesign*
*Context gathered: 2026-05-04*
