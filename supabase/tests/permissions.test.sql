-- เทสต์กฎสิทธิ์ รันด้วย npx supabase test db
-- ใช้ผู้ใช้และโรงงานจาก seed.sql ทุกอย่างอยู่ใน transaction และ rollback ตอนจบ ฐานข้อมูลจึงไม่เปลี่ยน
--   admin    1111...  admin ในโรงงาน A, viewer ในโรงงาน B
--   member   2222...  member ในโรงงาน A
--   viewer   3333...  viewer ในโรงงาน A
--   outsider 4444...  ไม่ได้อยู่โรงงานไหน
--   โรงงาน A aaaa...   โรงงาน B bbbb...
begin;
create extension if not exists pgtap with schema extensions;
select plan(31);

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
select is_empty('select id from factories', 'คนนอกโรงงานไม่เห็นโรงงาน');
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

select throws_ok(
  $$ update factory_members set role = 'viewer' where user_id = '22222222-2222-2222-2222-222222222222' $$,
  '42501', null, 'เปลี่ยน role ผ่านแอปไม่ได้ แม้เป็น admin');

select is((select count(*)::int from factories), 2, 'admin เห็นทั้งสองโรงงานที่ตัวเองอยู่');

with removed as (delete from electricity_reports returning 1)
select is(count(*)::int, 1, 'admin ลบรายงานที่เกิน 24 ชม. ได้') from removed;

-- ── ยังไม่ login ────────────────────────────────────────────────
set local role anon;
select throws_ok('select id from electricity_reports', '42501', null, 'คนที่ยังไม่ login อ่านรายงานไม่ได้');

select * from finish();
rollback;
