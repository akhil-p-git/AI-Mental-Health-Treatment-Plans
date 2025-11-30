# Task 7: Client Management - List and Create

## Overview
- **ID:** 7
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 4, 5

## Description
Implement client list page with search, filtering, and client creation/assignment flow

## Implementation Details
Build client list page with: Search and filter bar (by name/email, status), Client cards/table with status, last session, plan status, Add Client modal for inviting new or assigning existing clients, and client-therapist relationship management.

## Test Strategy
Test search/filter functionality, client creation, assignment, pagination

## Subtasks (7 total)

### 7.1: Create clients list API endpoint
- **Status:** pending

Create src/app/api/clients/route.ts GET endpoint with query params: search, status, page, limit. Return clients with relationship status, lastSession, planStatus. POST for creating new client.

### 7.2: Create SearchFilterBar component
- **Status:** pending

Create src/components/therapist/SearchFilterBar.tsx with search input (debounced), status filter dropdown (all, active, paused, terminated), sort options (name, lastSession, planStatus).

### 7.3: Create ClientCard component
- **Status:** pending

Create src/components/therapist/ClientCard.tsx displaying client avatar, name, status badge, last session date, plan status indicator, quick action buttons (View, New Session).

### 7.4: Create ClientsTable component
- **Status:** pending

Create src/components/therapist/ClientsTable.tsx as alternative table view with sortable columns, row actions. Use shadcn Table component.

### 7.5: Create AddClientModal component
- **Status:** pending

Create src/components/therapist/AddClientModal.tsx with form to add new client: search existing users or create new. Fields: email, firstName, lastName, role auto-set to CLIENT. Uses shadcn Dialog.

### 7.6: Create clients list page
- **Status:** pending
- **Depends on:** 7.1, 7.2, 7.3, 7.4, 7.5

Create src/app/(dashboard)/therapist/clients/page.tsx with SearchFilterBar, toggle between card/table view, AddClientModal trigger button, pagination component.

### 7.7: Create useClients hook
- **Status:** pending
- **Depends on:** 7.1

Create src/hooks/useClients.ts with React Query for fetching clients list, mutations for create/update client relationships.

