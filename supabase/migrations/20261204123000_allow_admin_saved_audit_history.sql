-- Permit platform administrators to inspect saved audit history while retaining member ownership isolation.
drop policy if exists "Users view own saved audits" on public.saved_audits;
create policy "Users and admins view saved audits"
  on public.saved_audits for select to authenticated
  using (
    (user_id = (select auth.uid()) and exists (
      select 1 from public.audit_runs r
      where r.id = saved_audits.audit_run_id and r.user_id = (select auth.uid())
    ))
    or (select public.is_indexingo_admin())
  );
