-- Consolidate billing SELECT policies while keeping all billing writes admin-only.
drop policy if exists "Admins can manage billing customers" on public.billing_customers;
drop policy if exists "Users view own billing customer" on public.billing_customers;
create policy "Users and admins view billing customers"
  on public.billing_customers for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_indexingo_admin()));
create policy "Admins insert billing customers"
  on public.billing_customers for insert to authenticated
  with check ((select public.is_indexingo_admin()));
create policy "Admins update billing customers"
  on public.billing_customers for update to authenticated
  using ((select public.is_indexingo_admin()))
  with check ((select public.is_indexingo_admin()));
create policy "Admins delete billing customers"
  on public.billing_customers for delete to authenticated
  using ((select public.is_indexingo_admin()));

drop policy if exists "Admins can manage billing subscriptions" on public.billing_subscriptions;
drop policy if exists "Users view own billing subscription" on public.billing_subscriptions;
create policy "Users and admins view billing subscriptions"
  on public.billing_subscriptions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_indexingo_admin()));
create policy "Admins insert billing subscriptions"
  on public.billing_subscriptions for insert to authenticated
  with check ((select public.is_indexingo_admin()));
create policy "Admins update billing subscriptions"
  on public.billing_subscriptions for update to authenticated
  using ((select public.is_indexingo_admin()))
  with check ((select public.is_indexingo_admin()));
create policy "Admins delete billing subscriptions"
  on public.billing_subscriptions for delete to authenticated
  using ((select public.is_indexingo_admin()));

drop policy if exists "Users view own billing invoices" on public.billing_invoices;
drop policy if exists "Admins manage billing invoices" on public.billing_invoices;
create policy "Users and admins view billing invoices"
  on public.billing_invoices for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_indexingo_admin()));
create policy "Admins insert billing invoices"
  on public.billing_invoices for insert to authenticated
  with check ((select public.is_indexingo_admin()));
create policy "Admins update billing invoices"
  on public.billing_invoices for update to authenticated
  using ((select public.is_indexingo_admin()))
  with check ((select public.is_indexingo_admin()));
create policy "Admins delete billing invoices"
  on public.billing_invoices for delete to authenticated
  using ((select public.is_indexingo_admin()));
