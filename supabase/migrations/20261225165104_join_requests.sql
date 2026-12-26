create type request_status as enum ('pending', 'approved', 'rejected');

create table join_requests (
  id uuid primary key default gen_random_uuid(),
  factory_id uuid not null references factories on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  status request_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- คนหนึ่งมีคำขอที่รออยู่ได้ใบเดียวต่อโรงงาน แต่คำขอเก่าที่ตอบแล้วมีได้หลายใบ
create unique index join_requests_one_pending
  on join_requests (factory_id, user_id) where status = 'pending';

alter table join_requests enable row level security;

create policy "view only your own requests" on join_requests
  for select to authenticated using (user_id = (select auth.uid()));

create policy "request to join factories you do not belong to" on join_requests
  for insert to authenticated
  with check (user_id = (select auth.uid()) and private.my_role(factory_id) is null);

create policy "cancel your own pending requests" on join_requests
  for delete to authenticated
  using (user_id = (select auth.uid()) and status = 'pending');

revoke all on join_requests from anon, authenticated;
grant select, delete on join_requests to authenticated;
grant insert (factory_id) on join_requests to authenticated;

drop policy "view factories you belong to" on factories;
create policy "view all factories" on factories
  for select to authenticated using (true);