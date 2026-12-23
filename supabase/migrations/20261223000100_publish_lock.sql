-- Two Publish clicks at the same moment could both pass the one-minute check and start two rebuilds.
-- A transaction-level advisory lock makes the check-then-insert run one at a time.
create or replace function public.request_publish() returns text
language plpgsql security definer set search_path = ''
as $$
declare hook text;
begin
  if not public.is_admin() then raise exception 'Only admins can publish' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('public.request_publish'));
  select value into hook from private.config where key = 'deploy_hook_url';
  if hook is null then return 'not_configured'; end if;
  if exists (select 1 from public.publish_log where requested_at > now() - interval '1 minute') then return 'too_soon'; end if;
  perform net.http_post(url := hook, body := '{}'::jsonb);
  insert into public.publish_log default values;
  return 'ok';
end $$;
revoke execute on function public.request_publish() from public, anon;
grant execute on function public.request_publish() to authenticated;
