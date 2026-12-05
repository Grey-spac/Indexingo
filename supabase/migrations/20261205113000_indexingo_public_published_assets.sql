-- Allow public page rendering to discover asset metadata only after its page is published.
drop policy if exists "Public read assets for published pages" on public.publishing_assets;
create policy "Public read assets for published pages" on public.publishing_assets
for select to anon, authenticated
using (
  exists (
    select 1 from public.published_pages p
    where p.submission_id=publishing_assets.submission_id and p.status='published'
  )
);
grant select on public.publishing_assets to anon;
