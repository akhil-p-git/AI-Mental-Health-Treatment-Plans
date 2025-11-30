# Task 1: Project Setup and Configuration

## Overview
- **ID:** 1
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** None

## Description
Initialize Next.js 14 project with TypeScript, Tailwind CSS, shadcn/ui, Prisma, and essential development tooling

## Implementation Details
Set up the foundational project structure with Next.js 14 App Router, TypeScript strict mode, Tailwind CSS, shadcn/ui component library, Prisma ORM, ESLint, Prettier, and Vitest. Configure environment variables template and Docker Compose for local PostgreSQL and Redis.

## Test Strategy
Verify project builds successfully, all linting passes, and development server starts without errors

## Subtasks (10 total)

### 1.1: Initialize Next.js 14 with TypeScript
- **Status:** pending

Run npx create-next-app@latest with TypeScript, ESLint, Tailwind CSS, App Router enabled. Use pnpm as package manager.

### 1.2: Configure TypeScript strict mode
- **Status:** pending
- **Depends on:** 1.1

Update tsconfig.json with strict: true, noUncheckedIndexedAccess: true, forceConsistentCasingInFileNames: true

### 1.3: Install and configure shadcn/ui
- **Status:** pending
- **Depends on:** 1.1

Run npx shadcn-ui@latest init, select default style, configure components.json. Install initial components: button, card, input, dialog, tabs, dropdown-menu, avatar, badge, toast

### 1.4: Install Prisma and configure PostgreSQL
- **Status:** pending
- **Depends on:** 1.1

Install prisma and @prisma/client. Run npx prisma init. Configure DATABASE_URL in .env for PostgreSQL connection.

### 1.5: Create Docker Compose for local development
- **Status:** pending
- **Depends on:** 1.1

Create docker-compose.yml with PostgreSQL 16 (pgvector/pgvector:pg16) on port 5432 and Redis 7 on port 6379. Add volume mounts for data persistence.

### 1.6: Configure ESLint and Prettier
- **Status:** pending
- **Depends on:** 1.1

Install prettier, eslint-config-prettier, eslint-plugin-prettier. Create .prettierrc with semi: true, singleQuote: true, tabWidth: 2. Update .eslintrc to extend prettier.

### 1.7: Set up Vitest for testing
- **Status:** pending
- **Depends on:** 1.1

Install vitest, @vitejs/plugin-react, @testing-library/react, @testing-library/jest-dom. Create vitest.config.ts with jsdom environment.

### 1.8: Create environment variables template
- **Status:** pending
- **Depends on:** 1.4

Create .env.example with DATABASE_URL, REDIS_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, OPENAI_API_KEY placeholders. Add .env to .gitignore.

### 1.9: Set up project directory structure
- **Status:** pending
- **Depends on:** 1.1

Create directories: src/app/(auth), src/app/(dashboard)/therapist, src/app/(dashboard)/client, src/app/api, src/components/ui, src/components/layout, src/components/therapist, src/components/client, src/lib, src/services, src/hooks, src/types, src/utils, prisma, __tests__

### 1.10: Install additional dependencies
- **Status:** pending
- **Depends on:** 1.1

Install: zustand, @tanstack/react-query, react-hook-form, zod, @hookform/resolvers, bcryptjs, @types/bcryptjs, date-fns, lucide-react, next-auth, openai, bullmq, ioredis

