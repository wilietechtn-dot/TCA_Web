begin;

create table public.candidate_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  consultation_id text not null unique,
  email text not null unique,
  full_name text not null,
  phone text not null default '',
  city text not null default '',
  created_at timestamptz not null default now()
);

create table public.candidate_followups (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidate_profiles(id) on delete cascade,
  kind text not null check (kind in ('session', 'note')),
  title text not null,
  description text not null default '',
  scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  check ((kind = 'session') = (scheduled_at is not null))
);

create index candidate_followups_candidate_id_idx
  on public.candidate_followups(candidate_id);

alter table public.candidate_profiles enable row level security;
alter table public.candidate_followups enable row level security;
revoke all on public.candidate_profiles, public.candidate_followups from anon, authenticated;
grant select on public.candidate_profiles, public.candidate_followups to authenticated;
grant update (full_name, phone, city) on public.candidate_profiles to authenticated;
grant select, insert, update on public.candidate_profiles to service_role;
grant select, insert on public.candidate_followups to service_role;

create policy "Candidate reads own profile" on public.candidate_profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Candidate updates own profile" on public.candidate_profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
create policy "Candidate reads own follow-ups" on public.candidate_followups
  for select to authenticated using (candidate_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('candidate-documents', 'candidate-documents', false, 5242880,
        array['application/pdf', 'image/jpeg', 'image/png']);

create policy "Candidate lists own documents" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'candidate-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (select 1 from public.candidate_profiles where id = (select auth.uid()))
  );

create policy "Candidate uploads own documents" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'candidate-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (select 1 from public.candidate_profiles where id = (select auth.uid()))
  );

-- Réutilise un compte vérifié ou déjà invité si l'association doit être relancée.
create function public.find_candidate_auth_id(candidate_email text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from auth.users
  where lower(email) = lower(candidate_email)
    and (email_confirmed_at is not null or invited_at is not null)
  order by created_at
  limit 1;
$$;

revoke all on function public.find_candidate_auth_id(text) from public, anon, authenticated;
grant execute on function public.find_candidate_auth_id(text) to service_role;

commit;
