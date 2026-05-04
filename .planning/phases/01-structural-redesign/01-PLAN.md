# Plan: Structural Redesign

Restructure the project source code into a role-based architecture.

## Tasks

### 1. Create Directory Structure
- [ ] Create `src/components/common`
- [ ] Create `src/components/admin`
- [ ] Create `src/components/auth`
- [ ] Create `src/components/batch-admin`
- [ ] Create `src/components/company`
- [ ] Create `src/components/ui`

### 2. Migrate Shared Components
- [ ] Move sidebars from `src/common/sidebar/*` to `src/components/common/`
- [ ] Move navbars from `src/common/navbar/*` to `src/components/common/`
- [ ] Move any shared UI components (buttons, etc.) to `src/components/ui/`

### 3. Implement Dashboard Layout
- [ ] Create `src/components/common/DashboardLayout.tsx`
- [ ] Update it to support dynamic sidebar and navbar rendering based on role.

### 4. Migrate Role-Specific Pages
- [ ] Move admin pages to `src/components/admin/`
- [ ] Move auth pages to `src/components/auth/`
- [ ] Move student/batch-admin/company pages to their respective folders in `src/components/`.

### 5. Update Imports and Routing
- [ ] Update `src/App.tsx` with new paths.
- [ ] Update `src/routes/` with new paths.
- [ ] Fix all broken imports across the project.

## Verification
- [ ] `npm run build`
- [ ] Visual verification of all dashboards.
