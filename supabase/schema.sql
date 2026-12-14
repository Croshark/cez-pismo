-- Run once in a NEW Supabase project dedicated to Cez Pismo.
begin;
create table if not exists public.cp_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('admin','member')),
  created_at timestamptz not null default now()
);
create table if not exists public.cp_progress (
  user_id uuid primary key references public.cp_members(user_id) on delete cascade,
  state jsonb not null default '{}'::jsonb check (jsonb_typeof(state)='object' and octet_length(state::text)<=1000000),
  revision bigint not null default 0 check (revision>=0),
  updated_at timestamptz not null default now()
);
alter table public.cp_members enable row level security;
alter table public.cp_progress enable row level security;
revoke all on public.cp_members,public.cp_progress from anon,authenticated;
grant select on public.cp_members to authenticated;
grant select,insert,update on public.cp_progress to authenticated;
grant all on public.cp_members,public.cp_progress to service_role;
create or replace function public.cp_is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.cp_members where user_id=(select auth.uid()) and role='admin');
$$;
revoke all on function public.cp_is_admin() from public,anon;
grant execute on function public.cp_is_admin() to authenticated;
drop policy if exists cp_members_read on public.cp_members;
create policy cp_members_read on public.cp_members for select to authenticated using (user_id=(select auth.uid()) or (select public.cp_is_admin()));
drop policy if exists cp_progress_read on public.cp_progress;
create policy cp_progress_read on public.cp_progress for select to authenticated using (user_id=(select auth.uid()) and exists(select 1 from public.cp_members m where m.user_id=(select auth.uid())));
drop policy if exists cp_progress_insert on public.cp_progress;
create policy cp_progress_insert on public.cp_progress for insert to authenticated with check (user_id=(select auth.uid()) and exists(select 1 from public.cp_members m where m.user_id=(select auth.uid())));
drop policy if exists cp_progress_update on public.cp_progress;
create policy cp_progress_update on public.cp_progress for update to authenticated using (user_id=(select auth.uid()) and exists(select 1 from public.cp_members m where m.user_id=(select auth.uid()))) with check (user_id=(select auth.uid()) and exists(select 1 from public.cp_members m where m.user_id=(select auth.uid())));
commit;
-- Create the initial admin via Authentication > Users first.
-- Then run the statement below separately, with the actual admin email:
-- insert into public.cp_members(user_id,email,role)
-- select id,email,'admin' from auth.users where lower(email)=lower('ADMIN_EMAIL')
-- on conflict(user_id) do update set role='admin',email=excluded.email;
