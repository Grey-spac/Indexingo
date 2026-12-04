-- Restrict RPC execution to authenticated sessions. Each callable SECURITY DEFINER
-- function retains an internal auth.uid()/role/ownership guard.
revoke all on function public.is_indexingo_admin() from public, anon;
grant execute on function public.is_indexingo_admin() to authenticated;

revoke all on function public.admin_edit_backlink_submission(uuid,text,text,text,text,text) from public, anon;
grant execute on function public.admin_edit_backlink_submission(uuid,text,text,text,text,text) to authenticated;

revoke all on function public.admin_moderate_backlink_submission(uuid,text,text) from public, anon;
grant execute on function public.admin_moderate_backlink_submission(uuid,text,text) to authenticated;

revoke all on function public.reserve_indexnow_batch(text,integer) from public, anon;
grant execute on function public.reserve_indexnow_batch(text,integer) to authenticated;

revoke all on function public.finish_indexnow_batch(uuid,text,integer,text) from public, anon;
grant execute on function public.finish_indexnow_batch(uuid,text,integer,text) to authenticated;

-- Trigger-only helpers are not public RPC endpoints.
revoke all on function public.log_new_backlink_submission() from public, anon, authenticated;
revoke all on function public.rls_auto_enable() from public, anon, authenticated;
