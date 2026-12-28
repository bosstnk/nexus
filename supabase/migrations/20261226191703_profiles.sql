create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  email text not null
);

create function private.sync_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email)
  on conflict (id) do update
    set full_name = excluded.full_name, email = excluded.email;
  return new;
end
$$;

create trigger sync_profile
  after insert or update of email, raw_user_meta_data on auth.users
  for each row execute function private.sync_profile();

insert into profiles (id, full_name, email)
select id, coalesce(raw_user_meta_data ->> 'full_name', ''), email from auth.users;

alter table join_requests
  drop constraint join_requests_user_id_fkey,
  add constraint join_requests_user_id_fkey
    foreign key (user_id) references profiles on delete cascade;

alter table profiles enable row level security;

create policy "view your own profile" on profiles
  for select to authenticated using (id = (select auth.uid()));

revoke all on profiles from anon, authenticated;
grant select on profiles to authenticated;
