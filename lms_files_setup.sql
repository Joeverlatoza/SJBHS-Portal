-- SJBHS Portal: PRIVATE file storage for the LMS (lessons, quizzes, handouts)
-- Run once in Supabase > SQL Editor. Safe to run again.
-- Path rule: <classId or "all">/<folder>/<file>
--   teachers  : can upload and delete
--   students  : can only download files of their own class (or "all")
--   everyone else / not signed in: no access. The bucket is NOT public.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lms-files', 'lms-files', false, 26214400, array[
  'application/pdf','application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv','text/plain','image/png','image/jpeg'])
on conflict (id) do update
  set public = false, file_size_limit = 26214400, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.sj_is_teacher() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.school_state s, jsonb_array_elements(s.data::jsonb -> 'teachers') t
    where s.id = 1 and lower(t ->> 'email') = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

create or replace function public.sj_my_class() returns text
language sql stable security definer set search_path = public as $$
  select st ->> 'classId' from public.school_state s, jsonb_array_elements(s.data::jsonb -> 'students') st
  where s.id = 1 and lower(st ->> 'email') = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1;
$$;

revoke all on function public.sj_is_teacher(), public.sj_my_class() from public, anon;
grant execute on function public.sj_is_teacher(), public.sj_my_class() to authenticated;

drop policy if exists "lms teachers upload" on storage.objects;
drop policy if exists "lms teachers delete" on storage.objects;
drop policy if exists "lms read own class" on storage.objects;

create policy "lms teachers upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'lms-files' and public.sj_is_teacher());
create policy "lms teachers delete" on storage.objects for delete to authenticated
  using (bucket_id = 'lms-files' and public.sj_is_teacher());
create policy "lms read own class" on storage.objects for select to authenticated
  using (bucket_id = 'lms-files' and (
    public.sj_is_teacher()
    or (storage.foldername(name))[1] = 'all'
    or (storage.foldername(name))[1] = public.sj_my_class()));
