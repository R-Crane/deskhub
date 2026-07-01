-- DeskHub schema
-- Run this in the Supabase SQL editor (Project > SQL Editor > New query)

-- 1. Profiles table (extends Supabase auth.users with role info)
create type user_role as enum ('requester', 'agent');
create type ticket_status as enum ('open', 'in_progress', 'resolved', 'closed');
create type ticket_priority as enum ('low', 'medium', 'high', 'urgent');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role user_role not null default 'requester',
  created_at timestamptz not null default now()
);

-- 2. Tickets table
create table tickets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null default 'general',
  priority ticket_priority not null default 'medium',
  status ticket_status not null default 'open',
  requester_id uuid not null references profiles(id) on delete cascade,
  assigned_agent_id uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Comments table (ticket activity / notes)
create table comments (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete cascade,
  author_id uuid not null references profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- 4. Auto-create a profile row whenever a new auth user signs up
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'requester')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Keep updated_at fresh on tickets
create function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger tickets_set_updated_at
  before update on tickets
  for each row execute procedure public.set_updated_at();

-- 6. Row Level Security
alter table profiles enable row level security;
alter table tickets enable row level security;
alter table comments enable row level security;

-- Profiles: anyone authenticated can read profiles (needed to show names/roles),
-- but only the owner can update their own row.
create policy "Profiles are viewable by authenticated users"
  on profiles for select
  using (auth.role() = 'authenticated');

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);

-- Helper: is the current user an agent?
create function public.is_agent()
returns boolean as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'agent'
  );
$$ language sql stable security definer;

-- Tickets: requesters see only their own tickets; agents see all tickets.
create policy "Requesters view own tickets, agents view all"
  on tickets for select
  using (requester_id = auth.uid() or public.is_agent());

create policy "Requesters can create tickets"
  on tickets for insert
  with check (requester_id = auth.uid());

create policy "Requesters can update own open tickets, agents can update any"
  on tickets for update
  using (
    (requester_id = auth.uid() and status = 'open')
    or public.is_agent()
  );

-- Comments: visible to anyone who can see the parent ticket.
create policy "Comments viewable if ticket is viewable"
  on comments for select
  using (
    exists (
      select 1 from tickets t
      where t.id = ticket_id
        and (t.requester_id = auth.uid() or public.is_agent())
    )
  );

create policy "Users can comment on tickets they can view"
  on comments for insert
  with check (
    author_id = auth.uid()
    and exists (
      select 1 from tickets t
      where t.id = ticket_id
        and (t.requester_id = auth.uid() or public.is_agent())
    )
  );
