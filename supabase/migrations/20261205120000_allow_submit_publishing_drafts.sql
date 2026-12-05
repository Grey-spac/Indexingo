-- Let owners submit an editable draft into the pending-review queue, then freeze it for review.
drop policy if exists "Users edit own unreviewed submissions" on public.publishing_submissions;
create policy "Users edit own unreviewed submissions" on public.publishing_submissions
for update to authenticated
using ((select auth.uid())=user_id and status in ('draft','changes_requested'))
with check ((select auth.uid())=user_id and status in ('draft','changes_requested','pending_review'));
