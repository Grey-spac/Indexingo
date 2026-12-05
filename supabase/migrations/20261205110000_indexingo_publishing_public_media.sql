-- Tie moderated comment contributions to their source submission and expose only published media objects.
alter table public.published_page_comments
  add column if not exists submission_id uuid unique references public.publishing_submissions(id) on delete set null;

drop policy if exists "Public read published Indexingo media" on storage.objects;
create policy "Public read published Indexingo media" on storage.objects for select to anon, authenticated
using (
  bucket_id='publishing-submissions'
  and exists (
    select 1
    from public.publishing_assets a
    join public.published_pages p on p.submission_id=a.submission_id
    where a.storage_bucket=storage.objects.bucket_id
      and a.storage_path=storage.objects.name
      and p.status='published'
  )
);
