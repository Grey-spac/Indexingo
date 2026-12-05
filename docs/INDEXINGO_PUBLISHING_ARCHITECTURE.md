# Indexingo Publishing Platform — Architecture

## Product decision
Upgrade the existing Indexingo application in-place. Keep the current URL audit, backlink monitoring, IndexNow, Google Search Console, authentication, admin roles, billing records, and site chrome. The new publishing workflow is additive and must not replace the legacy backlink monitoring tables.

## Publishing model
All 15 categories are driven by `publishing_categories` and category-specific JSON form schemas. Members create drafts and submit them for manual review. Admins review, request changes, approve, publish, unpublish, reject, or archive. Public pages are created only after approval and publication.

Categories: Profile Creation, Blog Post, Article, Business Listing, Image, PDF, Comment, Social Bookmark, FAQ, Guest Post, Directory, Classified, Form, PPT, and Web 2.0.

Comments are contributions attached to existing pages rather than standalone indexable URLs. Media submissions use a public landing page plus a validated asset. All public page content requires editorial quality review.

## Core data model
- `publishing_categories`: category registry, form schema, active/publishing flags.
- `publishing_submissions`: private drafts and review workflow.
- `published_pages`: canonical public pages, metadata, outbound-link attributes, indexability.
- `publishing_assets`: private uploaded asset metadata and storage references.
- `published_page_links`: explicit outbound link inventory.
- `published_page_indexing`: evidence-based indexing observations, separate from destination URL status.
- `publishing_audit_logs`: moderation and publishing audit trail.

## Publication and indexing rules
1. Submission is never public while pending, rejected, or in draft.
2. Admin approval is mandatory before publishing.
3. Only published pages with a self-canonical URL, no noindex directive, and editorial approval may enter XML sitemaps.
4. Sitemap inclusion and Google indexing are different states. Sitemap submission never means indexed.
5. Google Search Console URL Inspection results are authoritative only for a property the connected Google account can access. Third-party observations are labeled separately.
6. User-generated outbound links default to `rel="ugc nofollow"`; sponsored links use `rel="sponsored"`.
7. Never promise ranking improvements or guaranteed indexing.

## Security
Every new public-schema table has RLS. Users can access their own submissions and assets. Public visitors can read only published pages and active categories. Admin operations are checked server-side against the existing Indexingo admin authorization and audited. Service-role credentials remain server-only.

## Delivery sequence
1. Additive database migration and schema verification.
2. Category-driven user submission UI and API.
3. Admin moderation and publication workflow.
4. Public category pages and dynamic sitemaps.
5. Media upload and validation.
6. GSC monitoring for published page URLs and destination URLs as separate records.
7. Tests, Vercel preview build, then production release only after approval.
