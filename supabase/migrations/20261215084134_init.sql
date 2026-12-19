create type factory_role as enum ('viewer', 'member', 'admin');

create table factories (
  id uuid primary key default gen_random_uuid(),
  name text not null
);

create table factory_members (
  factory_id uuid not null references factories on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role factory_role not null,
  primary key (factory_id, user_id)
);

create table electricity_reports (
  id uuid primary key default gen_random_uuid(),
  factory_id uuid not null references factories on delete cascade,
  month date not null
    check (extract(day from month) = 1)
    -- ห้ามเดือนในอนาคต นับวันตามเวลาไทย
    check (month <= (now() at time zone 'Asia/Bangkok')::date),
  consumption_kwh numeric not null check (consumption_kwh > 0),
  cost numeric not null check (cost > 0),
  created_by uuid not null default auth.uid() references auth.users,
  created_at timestamptz not null default now(),
  unique (factory_id, month)
);

-- ── กฎสิทธิ์ ─────────────────────────────────────────────────────
create schema private;
grant usage on schema private to authenticated;

create function private.my_role(fid uuid) returns factory_role
language sql stable security definer set search_path = '' as $$
  select role from public.factory_members
  where factory_id = fid and user_id = (select auth.uid())
$$;

-- can_write และ can_edit เป็น helper function ช่วยตรวจสอบเงื่อนไข
create function can_write(f factories) returns boolean
language sql stable as $$
  select private.my_role(f.id) in ('member', 'admin')
$$;

-- member แก้หรือลบได้ภายใน 24 ชม. แม้คนอื่นเป็นคนบันทึก · admin ได้ตลอด
create function can_edit(r electricity_reports) returns boolean
language sql stable as $$
  select case private.my_role(r.factory_id)
    when 'admin' then true
    when 'member' then r.created_at > now() - interval '24 hours'
    else false
  end
$$;

alter table factories enable row level security;
alter table factory_members enable row level security;
alter table electricity_reports enable row level security;

create policy "view factories you belong to" on factories
  for select to authenticated using (private.my_role(id) is not null);

create policy "view only your own memberships" on factory_members
  for select to authenticated using (user_id = (select auth.uid()));

create policy "view reports of factories you belong to" on electricity_reports
  for select to authenticated using (private.my_role(factory_id) is not null);

create policy "add reports: member or admin" on electricity_reports
  for insert to authenticated
  with check (private.my_role(factory_id) in ('member', 'admin'));

create policy "update reports: admin anytime, member within 24h" on electricity_reports
  for update to authenticated using (can_edit(electricity_reports));

create policy "delete reports: admin anytime, member within 24h" on electricity_reports
  for delete to authenticated using (can_edit(electricity_reports));

-- Supabase ให้สิทธิ์ทุกอย่างกับตารางใหม่ไว้ก่อน ต้องถอนออกให้หมด grant ทีละคอลัมน์ข้างล่างถึงจะมีผล
revoke all on factories, factory_members, electricity_reports from anon, authenticated;

-- client ส่ง created_by, created_at หรือ factory_id ตอนแก้มาไม่ได้เลย จึงปลอมเวลาบันทึกเพื่อหนีกฎ 24 ชม. ไม่ได้
grant select on factories to authenticated;
grant select on factory_members to authenticated;
grant select, delete on electricity_reports to authenticated;
grant insert (factory_id, month, consumption_kwh, cost) on electricity_reports to authenticated;
grant update (month, consumption_kwh, cost) on electricity_reports to authenticated;
