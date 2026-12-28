create policy "admins view people requesting to join" on profiles
  for select to authenticated using (
    exists (
      select 1 from join_requests r
      where r.user_id = profiles.id and private.my_role(r.factory_id) = 'admin'
    )
  );

create policy "admins view requests to their factory" on join_requests
  for select to authenticated using (private.my_role(factory_id) = 'admin');

create policy "admins reject pending requests" on join_requests
  for update to authenticated
  using (private.my_role(factory_id) = 'admin' and status = 'pending')
  with check (status = 'rejected');

grant update (status) on join_requests to authenticated;

create function approve_join_request(request_id uuid, new_role factory_role) returns boolean
language sql security definer set search_path = '' as $$
  with approved as (
    update public.join_requests set status = 'approved'
    where id = request_id and status = 'pending' and private.my_role(factory_id) = 'admin'
    returning factory_id, user_id
  )
  insert into public.factory_members (factory_id, user_id, role)
  select factory_id, user_id, new_role from approved
  returning true
$$;

revoke execute on function approve_join_request from public, anon;
