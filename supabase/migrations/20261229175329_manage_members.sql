-- ให้ join จาก factory_members ไป profiles ได้
alter table factory_members
  drop constraint factory_members_user_id_fkey,
  add constraint factory_members_user_id_fkey
    foreign key (user_id) references profiles on delete cascade;

create policy "admins view members of their factory" on factory_members
  for select to authenticated using (private.my_role(factory_id) = 'admin');

create policy "admins view profiles of members" on profiles
  for select to authenticated using (
    exists (
      select 1 from factory_members m
      where m.user_id = profiles.id and private.my_role(m.factory_id) = 'admin'
    )
  );

-- ห้ามแก้หรือถอดตัวเอง โรงงานจะได้ไม่ขาดผู้ดูแล
create policy "admins change roles of other members" on factory_members
  for update to authenticated
  using (private.my_role(factory_id) = 'admin' and user_id <> (select auth.uid()));

create policy "admins remove other members" on factory_members
  for delete to authenticated
  using (private.my_role(factory_id) = 'admin' and user_id <> (select auth.uid()));

grant update (role), delete on factory_members to authenticated;