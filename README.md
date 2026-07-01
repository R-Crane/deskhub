# DeskHub

A lightweight IT helpdesk ticketing system — built to demonstrate practical full-stack engineering applied to a real IT operations problem (ticket intake, triage, and resolution workflows).

**Live demo:** _add your deployed Vercel URL here once deployed_

## Why I built this

As a System Administrator, I've spent years on the receiving end of helpdesk ticketing systems. DeskHub is my attempt to build one from the engineering side: modeling the requester/agent workflow, enforcing access rules at the database layer, and giving agents the visibility they need to triage effectively.

## Features

- Email/password auth with two roles: **requester** (submits and tracks tickets) and **agent** (triages, assigns, and resolves all tickets)
- Ticket CRUD: create, list, filter by status, view detail
- Status workflow: open → in progress → resolved → closed
- Agent assignment
- Threaded comments per ticket
- Agent dashboard: ticket counts by status, unassigned queue
- Row-level security enforced in Postgres — not just hidden in the UI. A requester cannot read or modify another requester's tickets even if they tamper with API calls directly, because the database itself rejects the query.

## Tech stack

- **Frontend:** React, Vite, React Router, Tailwind CSS
- **Backend:** Supabase (Postgres, Auth, Row-Level Security)
- **Deploy:** Vercel

## Local setup

1. Clone this repo and install dependencies:
   ```bash
   npm install
   ```

2. Create a [Supabase](https://supabase.com) project (free tier is fine).

3. In the Supabase dashboard, go to **SQL Editor > New query**, paste the contents of `supabase/schema.sql`, and run it. This creates the tables, the auto-profile trigger, and all row-level security policies.

4. Copy `.env.example` to `.env` and fill in your project's URL and anon key (found in **Project Settings > API**):
   ```bash
   cp .env.example .env
   ```

5. Run the dev server:
   ```bash
   npm run dev
   ```

6. Sign up two test accounts — one as a **requester**, one as an **agent** — to see both sides of the workflow.

## Database design notes

- `profiles` extends Supabase's built-in `auth.users` with a `role` column. A trigger (`handle_new_user`) auto-creates a profile row on signup, reading the role out of signup metadata.
- Access control lives in Postgres RLS policies, not application code. For example, the `tickets` select policy is:
  ```sql
  requester_id = auth.uid() or public.is_agent()
  ```
  This means even a compromised or buggy frontend can't leak another user's tickets — the database enforces the boundary.

## Roadmap (cut from v1 to ship faster)

- Email notifications on status change / new comment
- File attachments on tickets
- SLA timers and auto-escalation for overdue tickets
- Full audit log of ticket changes
- Multi-organization support

## What I'd improve with more time

- Optimistic UI updates instead of full refetch after mutations
- Test coverage (currently none — would add Vitest + React Testing Library for components, and pgTAP for RLS policy tests)
- Pagination on the ticket list once volume grows past a page
