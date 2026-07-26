# CLAUDE.md - MyDGX Support Portal Guidelines

## Stack Summary & Folder Structure
- **Framework**: Next.js 14/15 App Router (React, TypeScript)
- **Styling**: Tailwind CSS v4, Vanilla CSS
- **Database/Auth**: Supabase (Postgres, pgvector, Row Level Security)
- **AI/LLM**: Gemini API for text generation and embeddings
- **Folder Structure**:
  - `/app/(public)/support/...` — Public support center
  - `/app/(dashboard)/dashboard/...` — Admin dashboard
  - `/app/api/...` — API route handlers (SSE chat, ticket creation, etc.)
  - `/components/` — Shared UI components
  - `/lib/` — Supabase client configurations, utilities, and DB types
  - `/supabase/migrations/` — Supabase schema change scripts

## Commands & Build
- Development server: `npm run dev`
- Production build: `npm run build`
- Linting check: `npm run lint`

## Core Rules & Conventions
1. **Shadcn UI**: Always use shadcn/ui components. Never hand-roll buttons, inputs, or modals.
2. **Supabase Client Usage**:
   - Client-side routes/components use the browser client from `lib/supabase/client.ts`.
   - Route Handlers and Server Components use the server client from `lib/supabase/server.ts`.
   - **CRITICAL**: Never expose the Supabase `SERVICE_ROLE_KEY` to the browser or public client.
3. **Database Types**: All DB types come from `lib/database.types.ts` — never define them manually.
4. **AI/RAG Chat Streaming**: Streaming routes use Server-Sent Events (SSE) via a Response with a `ReadableStream`, not WebSockets.
5. **Aesthetics & Premium Polish**:
   - Align color scheme with MyDGX dark-native themes using defined theme tokens.
   - Ensure a modern, responsive layout (iPhone SE mobile baseline, 375px up).
   - Ensure clean micro-animations for interactive components.
