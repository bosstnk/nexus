-- เทสต์กฎสิทธิ์ รันด้วย npx supabase test db
-- ใช้ผู้ใช้และโรงงานจาก seed.sql ทุกอย่างอยู่ใน transaction และ rollback ตอนจบ ฐานข้อมูลจึงไม่เปลี่ยน
--   admin    1111...  admin ในโรงงาน A, viewer ในโรงงาน B
--   member   2222...  member ในโรงงาน A
--   viewer   3333...  viewer ในโรงงาน A
--   outsider 4444...  ไม่ได้อยู่โรงงานไหน
--   โรงงาน A aaaa...   โรงงาน B bbbb...
begin;
create extension if not exists pgtap with schema extensions;
select plan(62);

-- ล้างรายงานจาก seed ก่อน เทสต์ข้างล่างนับแถวจากที่ตัวเองใส่
delete from electricity_reports;

-- ทำตัวเหมือน PostgREST: สลับเป็น role ของคนที่ login แล้ว และบอกว่าเป็นใครผ่าน JWT claims
set local role authenticated;

-- ── บันทึก ─────────────────────────────────────────────────────
set local request.jwt.claims = '{"sub": "33333333-3333-3333-3333-333333333333"}';
select throws_ok(
  $$ insert into electricity_reports (factory_id, month, consumption_kwh, cost)
     values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-01-01', 48200, 192800) $$,
  '42501', null, 'viewer บันทึกรายงานไม่ได้');

set local request.jwt.claims = '{"sub": "22222222-2222-2222-2222-222222222222"}';
select lives_ok(
  $$ insert into electricity_reports (factory_id, month, consumption_kwh, cost)
     values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-01-01', 48200, 192800) $$,
  'member บันทึกรายงานได้');

select throws_ok(
  $$ insert into electricity_reports (factory_id, month, consumption_kwh, cost)
     values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-01-01', 1, 1) $$,
  '23505', null, 'บันทึกเดือนเดิมซ้ำไม่ได้');

select throws_ok(
  $$ insert into electricity_reports (factory_id, month, consumption_kwh, cost)
     values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-02-15', 1, 1) $$,
  '23514', null, 'month ต้องเป็นวันที่ 1');

select throws_ok(
  $$ insert into electricity_reports (factory_id, month, consumption_kwh, cost)
     values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', (date_trunc('month', now() at time zone 'Asia/Bangkok') + interval '1 month')::date, 1, 1) $$,
  '23514', null, 'บันทึกเดือนในอนาคตไม่ได้');

select throws_ok(
  $$ insert into electricity_reports (factory_id, month, consumption_kwh)
     values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-02-01', 1) $$,
  '23502', null, 'ต้องใส่ cost');

select throws_ok(
  $$ insert into electricity_reports (factory_id, month, consumption_kwh, cost, created_at)
     values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-02-01', 1, 1, now() + interval '1 year') $$,
  '42501', null, 'ส่ง created_at มาเองไม่ได้ จึงหนีกฎ 24 ชม. ไม่ได้');

-- ── แก้ภายใน 24 ชม. ───────────────────────────────────────────
with changed as (update electricity_reports set consumption_kwh = 48100 returning 1)
select is(count(*)::int, 1, 'member แก้รายงานที่เพิ่งบันทึกได้') from changed;

select is((select can_edit(r) from electricity_reports r), true, 'can_edit ของ member เป็น true ก่อนครบ 24 ชม.');

-- ── ย้ายเดือน ──────────────────────────────────────────────────
with changed as (update electricity_reports set month = '2026-02-01' returning 1)
select is(count(*)::int, 1, 'member ย้ายรายงานไปเดือนที่ว่างได้') from changed;

select throws_ok(
  $$ update electricity_reports set month = '2026-02-15' $$,
  '23514', null, 'ย้ายไปวันที่ไม่ใช่วันที่ 1 ไม่ได้');

select throws_ok(
  $$ update electricity_reports set month = (date_trunc('month', now() at time zone 'Asia/Bangkok') + interval '1 month')::date $$,
  '23514', null, 'ย้ายไปเดือนในอนาคตไม่ได้');

insert into electricity_reports (factory_id, month, consumption_kwh, cost)
values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-03-01', 1, 1);
select throws_ok(
  $$ update electricity_reports set month = '2026-03-01' where month = '2026-02-01' $$,
  '23505', null, 'ย้ายไปเดือนที่มีรายงานอยู่แล้วไม่ได้');
-- เทสต์ข้างล่างต้องเหลือรายงานแถวเดียว
delete from electricity_reports where month = '2026-03-01';

-- ── ย้อนเวลาบันทึกไป 25 ชม. ───────────────────────────────────
reset role;
update electricity_reports set created_at = now() - interval '25 hours';
-- รายงานของโรงงาน B ไว้ตรวจว่า admin ของ A ลบรายงานของ B ไม่ได้
insert into electricity_reports (factory_id, month, consumption_kwh, cost, created_by)
values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '2026-01-01', 1, 1, '11111111-1111-1111-1111-111111111111');
set local role authenticated;

with changed as (update electricity_reports set consumption_kwh = 1 returning 1)
select is(count(*)::int, 0, 'member แก้รายงานที่เกิน 24 ชม. ไม่ได้') from changed;

select is((select can_edit(r) from electricity_reports r), false, 'can_edit ของ member เป็น false หลังครบ 24 ชม.');

with removed as (delete from electricity_reports returning 1)
select is(count(*)::int, 0, 'member ลบรายงานที่เกิน 24 ชม. ไม่ได้') from removed;

set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111"}';
with changed as (update electricity_reports set consumption_kwh = 48000 returning 1)
select is(count(*)::int, 1, 'admin แก้รายงานที่เกิน 24 ชม. ได้') from changed;

-- ── การอ่าน ─────────────────────────────────────────────────────
set local request.jwt.claims = '{"sub": "44444444-4444-4444-4444-444444444444"}';

select is_empty('select id from electricity_reports', 'คนนอกโรงงานอ่านรายงานไม่เห็น');
select is((select count(*)::int from factories), 2, 'คนนอกโรงงานเห็นโรงงาน 2 แห่ง');
select is_empty('select role from factory_members', 'คนนอกโรงงานไม่เห็นสมาชิก');

set local request.jwt.claims = '{"sub": "33333333-3333-3333-3333-333333333333"}';
select is((select count(*)::int from electricity_reports), 1, 'viewer อ่านรายงานของโรงงานตัวเองได้');

select is((select can_write(f) from factories f where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'), false, 'can_write ของ viewer เป็น false');

with removed as (delete from electricity_reports returning 1)
select is(count(*)::int, 0, 'viewer ลบรายงานไม่ได้') from removed;

set local request.jwt.claims = '{"sub": "22222222-2222-2222-2222-222222222222"}';
select is((select can_write(f) from factories f where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'), true, 'can_write ของ member เป็น true');

select is((select count(*)::int from factory_members), 1, 'member เห็นแถวสมาชิกแค่ของตัวเอง');

-- ── ข้ามโรงงาน และ role ─────────────────────────────────────────
set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111"}';
select throws_ok(
  $$ insert into electricity_reports (factory_id, month, consumption_kwh, cost)
     values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '2026-01-01', 1, 1) $$,
  '42501', null, 'admin ของโรงงาน A บันทึกในโรงงาน B ที่ตัวเองเป็นแค่ viewer ไม่ได้');

with removed as (delete from electricity_reports where factory_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' returning 1)
select is(count(*)::int, 0, 'admin ของโรงงาน A ลบรายงานของโรงงาน B ไม่ได้') from removed;

with removed as (delete from electricity_reports returning 1)
select is(count(*)::int, 1, 'admin ลบรายงานที่เกิน 24 ชม. ได้') from removed;

-- ── ขอเข้าโรงงาน ───────────────────────────────────────────────
set local request.jwt.claims = '{"sub": "44444444-4444-4444-4444-444444444444"}';
select lives_ok(
  $$ insert into join_requests (factory_id)
     values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') $$,
  'ขอเข้าโรงงาน A');

select throws_ok(
  $$ insert into join_requests (factory_id)
      values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') $$,
      '23505',null,'ขอโรงงานเดิมซ้ำระหว่างรออนุมัติไม่ได้'
);

select throws_ok(
  $$ insert into join_requests (factory_id, status)
      values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb','approved') $$,
      '42501',null,'ส่ง status มาเองไม่ได้'
);

with changed as (update join_requests set status = 'approved' returning 1)
select is(count(*)::int, 0, 'อนุมัติคำขอตัวเองไม่ได้') from changed;

set local request.jwt.claims = '{"sub": "22222222-2222-2222-2222-222222222222"}';
select throws_ok(
  $$ insert into join_requests (factory_id)
      values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa') $$,
      '42501',null,'ขอเข้าโรงงานที่ตัวเองอยู่แล้วไม่ได้'
);

select is_empty('select id from join_requests', 'ไม่เห็นคำขอของคนอื่น');

with removed as (delete from join_requests returning 1)
select is(count(*)::int, 0, 'ลบคำขอของคนอื่น') from removed;

set local request.jwt.claims = '{"sub": "44444444-4444-4444-4444-444444444444"}';

with removed as (delete from join_requests where user_id = '44444444-4444-4444-4444-444444444444'  returning 1)
select is(count(*)::int, 1, 'ยกเลิกคำขอตัวเองได้') from removed;

reset role;
-- คำขอที่ approved ของ outsider ไว้ตรวจว่า outsider ลบคำขอที่ approved แล้วไม่ได้
insert into join_requests (factory_id, user_id, status)
values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444','approved');
set local role authenticated;

with removed as (delete from join_requests where user_id = '44444444-4444-4444-4444-444444444444' and status = 'approved'  returning 0)
select is(count(*)::int, 0, 'ลบคำขอที่อนุมัติแล้วไม่ได้') from removed;

-- ── โปรไฟล์ ────────────────────────────────────────────────────
set local request.jwt.claims = '{"sub": "44444444-4444-4444-4444-444444444444"}';
select is((select count(*)::int from profiles), 1, 'เห็นโปรไฟล์แค่ของตัวเอง');

-- ทำแทนระบบสมัครสมาชิก ซึ่งเขียน auth.users โดยตรง
reset role;
insert into auth.users (id, email, raw_user_meta_data)
values ('55555555-5555-5555-5555-555555555555', 'new@nexus.test', '{"full_name": "คนใหม่"}');
select is(
  (select full_name from profiles where id = '55555555-5555-5555-5555-555555555555'),
  'คนใหม่', 'สมัครแล้วมีโปรไฟล์เอง');

update auth.users set raw_user_meta_data = '{"full_name": "ชื่อใหม่"}'
where id = '55555555-5555-5555-5555-555555555555';
select is(
  (select full_name from profiles where id = '55555555-5555-5555-5555-555555555555'),
  'ชื่อใหม่', 'เปลี่ยนชื่อแล้วโปรไฟล์เปลี่ยนตาม');
set local role authenticated;

-- ── อนุมัติคำขอ ────────────────────────────────────────────────
reset role;
-- outsider ขอเข้าทั้งโรงงาน A (ลงท้าย 1) และ B (ลงท้าย 2)
delete from join_requests;
insert into join_requests (id, factory_id, user_id) values
  ('99999999-9999-9999-9999-999999999991', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444'),
  ('99999999-9999-9999-9999-999999999992', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '44444444-4444-4444-4444-444444444444');
set local role authenticated;

set local request.jwt.claims = '{"sub": "44444444-4444-4444-4444-444444444444"}';
select is(approve_join_request('99999999-9999-9999-9999-999999999991', 'admin'), null, 'คนขออนุมัติตัวเองผ่านฟังก์ชันไม่ได้');

set local request.jwt.claims = '{"sub": "22222222-2222-2222-2222-222222222222"}';
select is(approve_join_request('99999999-9999-9999-9999-999999999991', 'viewer'), null, 'member อนุมัติไม่ได้');
select is((select count(*)::int from profiles), 1, 'member ไม่เห็นโปรไฟล์คนขอ');

set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111"}';
select is(
  (select p.email from join_requests r join profiles p on p.id = r.user_id),
  'outsider@nexus.test', 'admin เห็นคำขอของโรงงานตัวเองพร้อมอีเมลคนขอ');
select is(approve_join_request('99999999-9999-9999-9999-999999999992', 'viewer'), null, 'admin ของโรงงาน A อนุมัติคำขอของโรงงาน B ไม่ได้');
select throws_ok(
  $$ update join_requests set status = 'approved' $$,
  '42501', null, 'admin แก้ status เป็น approved ตรง ๆ ไม่ได้ ต้องผ่านฟังก์ชัน');
select is(approve_join_request('99999999-9999-9999-9999-999999999991', 'member'), true, 'admin อนุมัติได้');
select is(approve_join_request('99999999-9999-9999-9999-999999999991', 'admin'), null, 'อนุมัติซ้ำไม่ได้');

with changed as (update join_requests set status = 'rejected' returning 1)
select is(count(*)::int, 0, 'ปฏิเสธคำขอที่อนุมัติแล้วไม่ได้') from changed;

reset role;
select is(
  (select role from factory_members where user_id = '44444444-4444-4444-4444-444444444444'),
  'member', 'อนุมัติแล้วเป็นสมาชิกตาม role ที่เลือก');
insert into join_requests (factory_id, user_id)
values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444');
set local role authenticated;

with changed as (update join_requests set status = 'rejected' returning 1)
select is(count(*)::int, 1, 'admin ปฏิเสธคำขอที่รออยู่ได้') from changed;

-- ── จัดการสมาชิก ───────────────────────────────────────────────
reset role;
-- viewer อยู่โรงงาน B ด้วย ไว้ตรวจว่า admin ของ A แตะสมาชิกของ B ไม่ได้
insert into factory_members (factory_id, user_id, role)
values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 'viewer');
set local role authenticated;

set local request.jwt.claims = '{"sub": "22222222-2222-2222-2222-222222222222"}';
with changed as (update factory_members set role = 'admin' returning 1)
select is(count(*)::int, 0, 'member ตั้งตัวเองเป็น admin ไม่ได้') from changed;
with removed as (delete from factory_members returning 1)
select is(count(*)::int, 0, 'member ถอดใครไม่ได้') from removed;

set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111"}';
select is(
  (select count(*)::int from factory_members m join profiles p on p.id = m.user_id
   where m.factory_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  4, 'admin เห็นสมาชิกทุกคนของโรงงานตัวเองพร้อมโปรไฟล์');
select is(
  (select count(*)::int from factory_members where factory_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'),
  1, 'admin ของโรงงาน A เห็นแค่แถวของตัวเองในโรงงาน B');

with changed as (update factory_members set role = 'viewer' where user_id = '11111111-1111-1111-1111-111111111111' returning 1)
select is(count(*)::int, 0, 'admin เปลี่ยน role ตัวเองไม่ได้') from changed;
with removed as (delete from factory_members where user_id = '11111111-1111-1111-1111-111111111111' returning 1)
select is(count(*)::int, 0, 'admin ถอดตัวเองไม่ได้') from removed;
select throws_ok(
  $$ update factory_members set factory_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' $$,
  '42501', null, 'ย้ายสมาชิกไปโรงงานอื่นไม่ได้');

with changed as (update factory_members set role = 'viewer' where user_id = '22222222-2222-2222-2222-222222222222' returning 1)
select is(count(*)::int, 1, 'admin เปลี่ยน role ของสมาชิกคนอื่นได้') from changed;
with removed as (delete from factory_members where user_id = '33333333-3333-3333-3333-333333333333' returning 1)
select is(count(*)::int, 1, 'admin ถอดสมาชิกได้เฉพาะในโรงงานตัวเอง') from removed;

set local request.jwt.claims = '{"sub": "33333333-3333-3333-3333-333333333333"}';
select is_empty(
  $$ select 1 from factory_members where factory_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' $$,
  'คนที่ถูกถอดไม่ได้อยู่ในโรงงานแล้ว');

-- ── ยังไม่ login ────────────────────────────────────────────────
set local role anon;
select throws_ok('select id from electricity_reports', '42501', null, 'คนที่ยังไม่ login อ่านรายงานไม่ได้');

select * from finish();
rollback;
