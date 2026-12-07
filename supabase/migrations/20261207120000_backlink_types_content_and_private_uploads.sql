-- Store the selected backlink subtype and its submission copy.
alter table public.public_backlink_submissions
  add column if not exists backlink_type text,
  add column if not exists submission_content text,
  add column if not exists attachment_path text,
  add column if not exists attachment_name text,
  add column if not exists attachment_mime_type text,
  add column if not exists attachment_size_bytes integer;

create index if not exists public_backlink_submissions_type_status_created
  on public.public_backlink_submissions(backlink_type, status, created_at desc);

-- Private submission files. The application must compress/validate files before upload.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'backlink-submissions',
  'backlink-submissions',
  false,
  307200,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'image/jpeg','image/png','image/webp',
    'video/mp4','audio/mpeg','audio/mp4'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 307200,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users upload own backlink attachments" on storage.objects;
create policy "Users upload own backlink attachments"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'backlink-submissions'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users view own backlink attachments" on storage.objects;
create policy "Users view own backlink attachments"
on storage.objects for select to authenticated
using (
  bucket_id = 'backlink-submissions'
  and (storage.foldername(name))[1] = auth.uid()::text
);
