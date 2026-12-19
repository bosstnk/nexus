-- ข้อมูลทดสอบ ใช้กับ Supabase บนเครื่องเท่านั้น db push ไม่ส่งไฟล์นี้ขึ้น cloud
-- ผู้ใช้ทุกคนใช้รหัสผ่านเดียวกัน คือ password123

-- Supabase Auth อ่านคอลัมน์ token พวกนี้เป็นข้อความ ถ้าปล่อยเป็น null จะ login ไม่ได้
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000'::uuid, id, 'authenticated', 'authenticated', email,
  extensions.crypt('password123', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}'::jsonb, jsonb_build_object('full_name', full_name),
  now(), now(),
  '', '', '', ''
from (values
  ('11111111-1111-1111-1111-111111111111'::uuid, 'admin@nexus.test',    'สมศรี ใจดี'),
  ('22222222-2222-2222-2222-222222222222'::uuid, 'member@nexus.test',   'สมชาย ขยัน'),
  ('33333333-3333-3333-3333-333333333333'::uuid, 'viewer@nexus.test',   'สมหญิง ดูดี'),
  ('44444444-4444-4444-4444-444444444444'::uuid, 'outsider@nexus.test', 'สมปอง นอกรั้ว')
) as u (id, email, full_name);

-- login ด้วยอีเมลต้องมี identity ของ provider email คนละหนึ่งแถว
insert into auth.identities (user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
select id, id::text, 'email',
  jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
  now(), now(), now()
from auth.users;

insert into factories (id, name) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'โรงงาน A'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'โรงงาน B');

-- outsider ไม่ได้อยู่โรงงานไหนเลย · admin ของ A เป็นแค่ viewer ใน B ไว้ทดสอบการข้ามโรงงาน
insert into factory_members (factory_id, user_id, role) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'admin'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'member'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'viewer'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'viewer');

-- โรงงาน A แถวแรกเกิน 24 ชม. แล้ว แถวที่สองเพิ่งบันทึก ไว้ดูว่าปุ่มแก้ของ member หายไปตามเวลา
insert into electricity_reports (factory_id, month, consumption_kwh, cost, created_by, created_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-10-01', 45200, 189840, '22222222-2222-2222-2222-222222222222', now() - interval '40 days'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-11-01', 48100, 202020.50, '22222222-2222-2222-2222-222222222222', now()),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '2026-11-01', 12750, 53550, '11111111-1111-1111-1111-111111111111', now());