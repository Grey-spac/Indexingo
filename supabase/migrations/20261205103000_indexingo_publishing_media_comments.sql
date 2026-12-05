-- Add moderated comments and private media storage for the Indexingo publishing engine.
create table if not exists public.published_page_comments (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.published_pages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  status text not null default 'pending',
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint published_page_comments_content_length check (char_length(content) between 2 and 5000),
  constraint published_page_comments_status_check check (status in ('pending','approved','rejected'))
);
create index if not exists published_page_comments_page_idx on public.published_page_comments(page_id, created_at desc) where status='approved';
alter table public.published_page_comments enable row level security;
drop policy if exists "Public read approved page comments" on public.published_page_comments;
create policy "Public read approved page comments" on public.published_page_comments for select to anon, authenticated using (status='approved');
drop policy if exists "Users read own page comments" on public.published_page_comments;
create policy "Users read own page comments" on public.published_page_comments for select to authenticated using ((select auth.uid())=user_id or (select public.is_indexingo_admin()));
drop policy if exists "Users submit pending page comments" on public.published_page_comments;
create policy "Users submit pending page comments" on public.published_page_comments for insert to authenticated with check ((select auth.uid())=user_id and status='pending');
drop policy if exists "Admins moderate page comments" on public.published_page_comments;
create policy "Admins moderate page comments" on public.published_page_comments for all to authenticated using ((select public.is_indexingo_admin())) with check ((select public.is_indexingo_admin()));
grant select, insert, update, delete on public.published_page_comments to authenticated;
grant select on public.published_page_comments to anon;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('publishing-submissions','publishing-submissions',false,52428800,
  array['image/jpeg','image/png','image/webp','image/gif','application/pdf','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation'])
on conflict (id) do update set public=false,file_size_limit=52428800,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Users upload own Indexingo publishing assets" on storage.objects;
create policy "Users upload own Indexingo publishing assets" on storage.objects for insert to authenticated
with check (bucket_id='publishing-submissions' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users read own Indexingo publishing assets" on storage.objects;
create policy "Users read own Indexingo publishing assets" on storage.objects for select to authenticated
using (bucket_id='publishing-submissions' and ((storage.foldername(name))[1]=(select auth.uid())::text or (select public.is_indexingo_admin())));
drop policy if exists "Users delete own Indexingo publishing assets" on storage.objects;
create policy "Users delete own Indexingo publishing assets" on storage.objects for delete to authenticated
using (bucket_id='publishing-submissions' and (storage.foldername(name))[1]=(select auth.uid())::text);
