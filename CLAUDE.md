# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Workeasy MVP** - Mobile-first PWA for shift scheduling and team communication in retail stores. Built with Next.js 15 + Supabase backend-as-a-service.

**Core Mission**: Automate shift change requests and reduce manual coordination time for store managers and staff by 50%.

## Development Commands

```bash
# Development server with Turbopack
npm run dev

# Production build
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Add shadcn/ui components (when needed)
npx shadcn@latest add [component-name]
```

## Architecture Overview

### Technology Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **UI**: TailwindCSS + shadcn/ui design system
- **Backend**: Supabase (Auth, Postgres, Realtime, Storage)
- **State Management**: TanStack Query + Zustand + React Context
- **PWA**: Service worker + Web Push notifications

### Key Architecture Patterns

**1. Feature-Based Organization**
```
src/features/[feature]/
├── api.ts          # Supabase client functions
├── components/     # Feature-specific components
├── hooks/         # Feature-specific hooks
└── types.ts       # Feature types
```

**2. Authentication Flow**
- Supabase Auth with email/password + OAuth (Google, Kakao)
- Role-based access: `staff` | `manager` | `hq`
- Middleware protection: `/schedule`, `/chat`, `/onboarding` routes
- Profile auto-creation via database triggers

**3. Real-time Architecture**
- Supabase Realtime subscriptions for live updates
- Pattern: `subscribeShifts()`, `subscribeMessages()` functions
- WebSocket connections managed at component level

**4. Database Schema (Core Tables)**
- `profiles` (user roles, store association)
- `stores` (multi-tenant structure)
- `shifts` (schedule data with RLS)
- `shift_requests` (change workflow)
- `chat_channels` + `chat_messages`
- All tables use Row Level Security (RLS)

## Development Guidelines

### Code Conventions
- **Client Components**: Use `'use client'` directive for all components
- **Page Params**: Always use Promise for page.tsx params props
- **Supabase**: Use feature-specific API modules (`/features/*/api.ts`)
- **Forms**: React Hook Form + Zod validation
- **Styling**: TailwindCSS with shadcn/ui components
- **Icons**: Lucide React
- **Date Handling**: date-fns library

### File Patterns
- Absolute imports with `@/` alias
- TypeScript strict mode enabled
- Feature folders: `/features/[name]/`
- UI components: `/components/ui/`
- Utilities: `/lib/`

### Database Development
- All migrations in `/supabase/migrations/`
- Use idempotent SQL with `IF NOT EXISTS` checks
- Follow RLS patterns from existing migrations
- Include proper constraints, triggers, and indexes

### Authentication Patterns
- Use `useAuth()` hook for user state
- Server-side auth via `createClient()` from `/lib/supabase/server`
- Protected routes handled by middleware
- Role checks: manager/hq roles for admin features

### State Management
- **Server State**: TanStack Query for API data
- **Client State**: Zustand for global state
- **Component State**: React hooks + React Context

### Environment Configuration
- Required: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Optional: `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (Web Push)
- Centralized in `/lib/env.ts` with validation

## Testing & Quality

### Code Quality
- ESLint with Next.js config
- TypeScript strict mode
- Clean code principles (see .cursor/rules)
- No magic numbers or abbreviations

### Deployment
- Vercel deployment ready
- PWA manifest configured
- Service worker for offline capabilities

## Domain Logic

### Core User Flows
1. **Staff**: View shifts → Request changes → Get notifications
2. **Manager**: Create schedules → Approve/reject requests → Send announcements  
3. **HQ**: Monitor all stores → View reports → Manage permissions

### Business Rules
- Staff can only see their own store data
- Managers can edit schedules for their store
- HQ has read-only access to all stores (MVP)
- Shift requests trigger push notifications
- Chat integrates with shift approval workflow

### Key Features (MVP Scope)
- Drag & drop schedule creation (manager-only)
- Shift change request workflow with approvals
- Real-time chat with system message integration
- PWA installation + push notifications
- Training materials upload/access

## Important Notes

- **Korean Language**: Check UTF-8 encoding for Korean text
- **Mobile-First**: All UI must work well on mobile devices
- **Real-time**: Critical for schedule changes and chat messages
- **Security**: RLS policies enforce data access control
- **Performance**: <300ms average response time target