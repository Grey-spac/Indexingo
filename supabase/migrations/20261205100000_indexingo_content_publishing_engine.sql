-- Indexingo publishing engine: additive schema; preserves existing backlink monitoring tables.
create table if not exists public.publishing_categories (
  slug text primary key,
  name text not null,
  description text not null default '',
  icon text not null default 'file-text',
  is_active boolean not null default true,
  publishes_page boolean not null default true,
  requires_asset boolean not null default false,
  field_schema jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint publishing_categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint publishing_categories_field_schema_array check (jsonb_typeof(field_schema) = 'array')
);

insert into public.publishing_categories (slug,name,description,icon,publishes_page,requires_asset,sort_order,field_schema) values
('profile','Profile Creation','Professional member, author and portfolio profiles.','user-round',true,false,10,'[{"key":"display_name","label":"Display name","type":"text","required":true},{"key":"bio","label":"Professional bio","type":"textarea","required":true},{"key":"website_url","label":"Website URL","type":"url","required":false}]'::jsonb),
('blog-post','Blog Post','Original blog posts with author attribution.','notebook-pen',true,false,20,'[{"key":"body","label":"Blog content","type":"richtext","required":true},{"key":"tags","label":"Tags","type":"tags","required":false}]'::jsonb),
('article','Article Submission','Editorial articles with contextual references.','newspaper',true,false,30,'[{"key":"body","label":"Article content","type":"richtext","required":true},{"key":"tags","label":"Tags","type":"tags","required":false}]'::jsonb),
('business-listing','Business Listing','Useful business profiles and service details.','building-2',true,false,40,'[{"key":"business_name","label":"Business name","type":"text","required":true},{"key":"business_category","label":"Business category","type":"text","required":true},{"key":"location","label":"Location","type":"text","required":false},{"key":"business_description","label":"Business description","type":"textarea","required":true}]'::jsonb),
('image','Image Submission','Original images with captions and attribution.','image',true,true,50,'[{"key":"caption","label":"Image caption","type":"text","required":true},{"key":"alt_text","label":"Image alt text","type":"text","required":true},{"key":"source_credit","label":"Image credit","type":"text","required":false}]'::jsonb),
('pdf','PDF Submission','Useful documents with a public landing page.','file-pdf',true,true,60,'[{"key":"document_summary","label":"Document summary","type":"textarea","required":true}]'::jsonb),
('comment','Comment Submission','Relevant moderated comments on existing Indexingo content.','message-square',false,false,70,'[{"key":"parent_page_slug","label":"Page to comment on","type":"text","required":true},{"key":"body","label":"Comment","type":"textarea","required":true}]'::jsonb),
('social-bookmark','Social Bookmarking','Curated resources with context and editorial notes.','bookmark',true,false,80,'[{"key":"resource_url","label":"Resource URL","type":"url","required":true},{"key":"editorial_note","label":"Why this resource is useful","type":"textarea","required":true}]'::jsonb),
('faq','FAQ Submission','Useful questions and evidence-based answers.','circle-help',true,false,90,'[{"key":"question","label":"Question","type":"text","required":true},{"key":"answer","label":"Answer","type":"richtext","required":true}]'::jsonb),
('guest-post','Guest Post','Guest articles reviewed by the editorial team.','pen-tool',true,false,100,'[{"key":"author_bio","label":"Author bio","type":"textarea","required":true},{"key":"body","label":"Guest article","type":"richtext","required":true}]'::jsonb),
('directory','Directory Submission','Curated website, product and service directory entries.','folder-tree',true,false,110,'[{"key":"listing_name","label":"Listing name","type":"text","required":true},{"key":"listing_category","label":"Category","type":"text","required":true},{"key":"listing_description","label":"Description","type":"textarea","required":true}]'::jsonb),
('classified','Classified Submission','Moderated announcements and classified listings.','clipboard-list',true,false,120,'[{"key":"listing_type","label":"Listing type","type":"text","required":true},{"key":"listing_description","label":"Description","type":"textarea","required":true}]'::jsonb),
('form','Form Submission','Structured community contributions and resource submissions.','form-input',true,false,130,'[{"key":"form_response","label":"Contribution details","type":"textarea","required":true}]'::jsonb),
('ppt','PPT Submission','Presentation files with descriptions and public landing pages.','presentation',true,true,140,'[{"key":"presentation_summary","label":"Presentation summary","type":"textarea","required":true}]'::jsonb),
('web-2-0','Web 2.0 Publishing','Community posts and educational resource pages.','globe',true,false,150,'[{"key":"body","label":"Post content","type":"richtext","required":true},{"key":"tags","label":"Tags","type":"tags","required":false}]'::jsonb)
on conflict (slug) do update set
  name=excluded.name, description=excluded.description, icon=excluded.icon,
  publishes_page=excluded.publishes_page, requires_asset=excluded.requires_asset,
  sort_order=excluded.sort_order, field_schema=excluded.field_schema, updated_at=now();

create table if not exists public.publishing_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  website_id uuid references public.user_sites(id) on delete set null,
  category_slug text not null references public.publishing_categories(slug),
  title text not null,
  summary text not null default '',
  body_markdown text not null default '',
  destination_url text,
  anchor_text text not null default '',
  submission_data jsonb not null default '{}'::jsonb,
  status text not null default 'draft',
  review_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint publishing_submissions_status_check check (status in ('draft','pending_review','changes_requested','approved','rejected','published','archived')),
  constraint publishing_submissions_title_length check (char_length(title) between 3 and 180),
  constraint publishing_submissions_summary_length check (char_length(summary) <= 500),
  constraint publishing_submissions_body_length check (char_length(body_markdown) <= 150000),
  constraint publishing_submissions_anchor_length check (char_length(anchor_text) <= 300),
  constraint publishing_submissions_destination_url check (destination_url is null or (destination_url ~* '^https?://' and char_length(destination_url) <= 2048)),
  constraint publishing_submissions_data_object check (jsonb_typeof(submission_data) = 'object')
);

create index if not exists publishing_submissions_user_created_idx on public.publishing_submissions(user_id, created_at desc);
create index if not exists publishing_submissions_status_created_idx on public.publishing_submissions(status, created_at desc);
create index if not exists publishing_submissions_category_idx on public.publishing_submissions(category_slug, status);

create table if not exists public.published_pages (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique references public.publishing_submissions(id) on delete cascade,
  author_user_id uuid not null references auth.users(id) on delete restrict,
  category_slug text not null references public.publishing_categories(slug),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  body_markdown text not null default '',
  destination_url text,
  anchor_text text not null default '',
  outbound_rel text not null default 'ugc nofollow',
  seo_title text not null default '',
  meta_description text not null default '',
  canonical_url text,
  robots_index boolean not null default false,
  robots_follow boolean not null default true,
  status text not null default 'published',
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_pages_status_check check (status in ('published','unpublished','archived')),
  constraint published_pages_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint published_pages_destination_url check (destination_url is null or (destination_url ~* '^https?://' and char_length(destination_url) <= 2048)),
  constraint published_pages_outbound_rel_check check (outbound_rel in ('ugc nofollow','ugc','nofollow','sponsored nofollow','sponsored','nofollow sponsored',''))
);

create index if not exists published_pages_public_idx on public.published_pages(published_at desc) where status='published';
create index if not exists published_pages_sitemap_idx on public.published_pages(category_slug, published_at desc) where status='published' and robots_index=true;

create table if not exists public.publishing_assets (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.publishing_submissions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_bucket text not null default 'publishing-submissions',
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  sha256 text,
  created_at timestamptz not null default now(),
  constraint publishing_assets_size_check check (size_bytes > 0 and size_bytes <= 52428800),
  constraint publishing_assets_unique_path unique(storage_bucket, storage_path)
);
create index if not exists publishing_assets_submission_idx on public.publishing_assets(submission_id);

create table if not exists public.published_page_links (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.published_pages(id) on delete cascade,
  destination_url text not null,
  anchor_text text not null default '',
  rel_attributes text not null default 'ugc nofollow',
  created_at timestamptz not null default now(),
  constraint published_page_links_url_check check (destination_url ~* '^https?://' and char_length(destination_url) <= 2048),
  constraint published_page_links_anchor_check check (char_length(anchor_text) <= 300)
);
create index if not exists published_page_links_page_idx on public.published_page_links(page_id);

create table if not exists public.published_page_indexing (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.published_pages(id) on delete cascade,
  checked_url text not null,
  source text not null,
  status text not null default 'unknown',
  observed_at timestamptz not null default now(),
  last_crawl_at timestamptz,
  raw_result jsonb not null default '{}'::jsonb,
  error_message text,
  constraint published_page_indexing_source_check check (source in ('google_search_console','third_party','http_check','sitemap')),
  constraint published_page_indexing_status_check check (status in ('submitted','pending','indexed','not_indexed','crawled_not_indexed','discovered_not_indexed','excluded','error','unknown'))
);
create index if not exists published_page_indexing_history_idx on public.published_page_indexing(page_id, observed_at desc);

create table if not exists public.publishing_audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  submission_id uuid references public.publishing_submissions(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists publishing_audit_logs_created_idx on public.publishing_audit_logs(created_at desc);

alter table public.publishing_categories enable row level security;
alter table public.publishing_submissions enable row level security;
alter table public.published_pages enable row level security;
alter table public.publishing_assets enable row level security;
alter table public.published_page_links enable row level security;
alter table public.published_page_indexing enable row level security;
alter table public.publishing_audit_logs enable row level security;

drop policy if exists "Public can read active publishing categories" on public.publishing_categories;
create policy "Public can read active publishing categories" on public.publishing_categories for select to anon, authenticated using (is_active=true);
drop policy if exists "Admins manage publishing categories" on public.publishing_categories;
create policy "Admins manage publishing categories" on public.publishing_categories for all to authenticated using ((select public.is_indexingo_admin())) with check ((select public.is_indexingo_admin()));

drop policy if exists "Users read own publishing submissions" on public.publishing_submissions;
create policy "Users read own publishing submissions" on public.publishing_submissions for select to authenticated using ((select auth.uid())=user_id or (select public.is_indexingo_admin()));
drop policy if exists "Users create own publishing submissions" on public.publishing_submissions;
create policy "Users create own publishing submissions" on public.publishing_submissions for insert to authenticated with check ((select auth.uid())=user_id and status in ('draft','pending_review'));
drop policy if exists "Users edit own unreviewed submissions" on public.publishing_submissions;
create policy "Users edit own unreviewed submissions" on public.publishing_submissions for update to authenticated using ((select auth.uid())=user_id and status in ('draft','changes_requested')) with check ((select auth.uid())=user_id and status in ('draft','changes_requested'));
drop policy if exists "Admins manage publishing submissions" on public.publishing_submissions;
create policy "Admins manage publishing submissions" on public.publishing_submissions for all to authenticated using ((select public.is_indexingo_admin())) with check ((select public.is_indexingo_admin()));

drop policy if exists "Public read published pages" on public.published_pages;
create policy "Public read published pages" on public.published_pages for select to anon, authenticated using (status='published');
drop policy if exists "Authors read own published pages" on public.published_pages;
create policy "Authors read own published pages" on public.published_pages for select to authenticated using ((select auth.uid())=author_user_id or (select public.is_indexingo_admin()));
drop policy if exists "Admins manage published pages" on public.published_pages;
create policy "Admins manage published pages" on public.published_pages for all to authenticated using ((select public.is_indexingo_admin())) with check ((select public.is_indexingo_admin()));

drop policy if exists "Users read own publishing assets" on public.publishing_assets;
create policy "Users read own publishing assets" on public.publishing_assets for select to authenticated using ((select auth.uid())=user_id or (select public.is_indexingo_admin()));
drop policy if exists "Users attach own publishing assets" on public.publishing_assets;
create policy "Users attach own publishing assets" on public.publishing_assets for insert to authenticated with check ((select auth.uid())=user_id and exists (select 1 from public.publishing_submissions s where s.id=submission_id and s.user_id=(select auth.uid())));
drop policy if exists "Admins manage publishing assets" on public.publishing_assets;
create policy "Admins manage publishing assets" on public.publishing_assets for all to authenticated using ((select public.is_indexingo_admin())) with check ((select public.is_indexingo_admin()));

drop policy if exists "Public read links for published pages" on public.published_page_links;
create policy "Public read links for published pages" on public.published_page_links for select to anon, authenticated using (exists (select 1 from public.published_pages p where p.id=page_id and p.status='published'));
drop policy if exists "Admins manage published page links" on public.published_page_links;
create policy "Admins manage published page links" on public.published_page_links for all to authenticated using ((select public.is_indexingo_admin())) with check ((select public.is_indexingo_admin()));

drop policy if exists "Users read own page indexing" on public.published_page_indexing;
create policy "Users read own page indexing" on public.published_page_indexing for select to authenticated using (exists (select 1 from public.published_pages p where p.id=page_id and (p.author_user_id=(select auth.uid()) or (select public.is_indexingo_admin()))));
drop policy if exists "Admins manage page indexing" on public.published_page_indexing;
create policy "Admins manage page indexing" on public.published_page_indexing for all to authenticated using ((select public.is_indexingo_admin())) with check ((select public.is_indexingo_admin()));

drop policy if exists "Admins read publishing audit logs" on public.publishing_audit_logs;
create policy "Admins read publishing audit logs" on public.publishing_audit_logs for select to authenticated using ((select public.is_indexingo_admin()));
drop policy if exists "Admins insert publishing audit logs" on public.publishing_audit_logs;
create policy "Admins insert publishing audit logs" on public.publishing_audit_logs for insert to authenticated with check ((select public.is_indexingo_admin()) and actor_id=(select auth.uid()));

grant select on public.publishing_categories to anon, authenticated;
grant insert, update, delete on public.publishing_categories to authenticated;
grant select, insert, update on public.publishing_submissions to authenticated;
grant select on public.published_pages, public.published_page_links to anon, authenticated;
grant insert, update, delete on public.published_pages, public.published_page_links to authenticated;
grant select, insert, update, delete on public.publishing_assets to authenticated;
grant select, insert, update on public.published_page_indexing to authenticated;
grant select, insert on public.publishing_audit_logs to authenticated;
