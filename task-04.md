# Task 4: Authentication System with NextAuth.js

## Overview
- **ID:** 4
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 2

## Description
Implement complete authentication with registration, login, JWT sessions, and role-based access

## Implementation Details
Set up NextAuth.js with credentials provider, JWT strategy with 15-minute access tokens and 7-day refresh tokens, registration endpoint with password hashing (bcrypt cost 12), login/logout flows, role-based middleware for THERAPIST/CLIENT/ADMIN, and session management.

## Test Strategy
Test registration, login, logout, token refresh, and role-based route protection

## Subtasks (10 total)

### 4.1: Configure NextAuth.js
- **Status:** pending

Create src/lib/auth.ts with NextAuth configuration. Set up JWT strategy, session callback to include user role and id, NEXTAUTH_SECRET and NEXTAUTH_URL env vars.

### 4.2: Implement Credentials Provider
- **Status:** pending
- **Depends on:** 4.1

Create credentials provider that validates email/password against database, uses bcrypt.compare for password verification, returns user object with id, email, role.

### 4.3: Create registration API endpoint
- **Status:** pending
- **Depends on:** 4.1

Create src/app/api/auth/register/route.ts POST endpoint. Validate input with Zod (email format, password strength), check email uniqueness, hash password (bcrypt cost 12), create User and role-specific profile.

### 4.4: Create NextAuth API route
- **Status:** pending
- **Depends on:** 4.2

Create src/app/api/auth/[...nextauth]/route.ts exporting GET and POST handlers from NextAuth.

### 4.5: Implement JWT callbacks
- **Status:** pending
- **Depends on:** 4.4

Add jwt callback to include userId and role in token. Add session callback to expose userId and role to client. Configure token expiration (15 min access, 7 day refresh).

### 4.6: Create auth middleware
- **Status:** pending
- **Depends on:** 4.5

Create src/middleware.ts using NextAuth middleware. Protect routes: /therapist/* requires THERAPIST role, /client/* requires CLIENT role, /admin/* requires ADMIN role.

### 4.7: Create useAuth hook
- **Status:** pending
- **Depends on:** 4.4

Create src/hooks/useAuth.ts hook wrapping useSession from next-auth/react. Expose user, isLoading, isAuthenticated, role, login, logout functions.

### 4.8: Create auth context provider
- **Status:** pending
- **Depends on:** 4.7

Create src/components/providers/AuthProvider.tsx wrapping SessionProvider from next-auth/react. Add to root layout.

### 4.9: Create login page
- **Status:** pending
- **Depends on:** 4.8

Create src/app/(auth)/login/page.tsx with email/password form using react-hook-form and Zod validation. Handle signIn from next-auth/react, redirect based on role.

### 4.10: Create registration page
- **Status:** pending
- **Depends on:** 4.3, 4.9

Create src/app/(auth)/register/page.tsx with registration form including role selection (therapist/client), form validation, API call to /api/auth/register, auto-login on success.

