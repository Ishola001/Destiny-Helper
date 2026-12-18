-- Run this once in Supabase Dashboard > SQL Editor.
-- Creates the public attachment bucket with a 50 MB per-file limit.
insert into storage.buckets (id, name, public, file_size_limit)
values ('destiny-attachments', 'destiny-attachments', true, 52428800)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit;

-- The portal uses its Supabase publishable key without a Supabase user login.
-- This policy permits uploads to this bucket only. Public bucket URLs are readable
-- by anyone who has the URL; random object names make URLs difficult to guess.
drop policy if exists "Destiny Helper attachment uploads" on storage.objects;
create policy "Destiny Helper attachment uploads"
on storage.objects
for insert
to anon, authenticated
with check (bucket_id = 'destiny-attachments');
