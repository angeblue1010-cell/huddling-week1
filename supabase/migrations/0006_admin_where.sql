-- 관리자 비밀번호가 저장되지 않던 것 고침 (docs/decisions.md D26)
-- Supabase 는 앱(API)에서 온 요청이면 함수 안이라도 where 없는 update 를 막는다: "UPDATE requires a WHERE clause"
-- SQL Editor 에서는 막지 않아 만들 때 드러나지 않았다. 한 줄뿐인 표라 where only_one 이 곧 그 줄이다
-- 바뀐 것은 where only_one 세 곳뿐이다. 권한은 0005 에서 준 그대로 남는다

create or replace function public.admin_setup(code text, password text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  gate private.admin_gate;
begin
  select * into gate from private.admin_gate for update;
  if code is null or gate.setup_hash is null or gate.setup_until < now()
     or gate.setup_hash <> encode(extensions.digest(code, 'sha256'), 'hex') then
    return '{"error":"link"}';
  end if;
  -- bcrypt 는 72바이트까지만 본다
  if password is null or length(password) < 8 or octet_length(password) > 72 then
    return '{"error":"length"}';
  end if;
  update private.admin_gate
     set password_hash = extensions.crypt(password, extensions.gen_salt('bf', 10)),
         setup_hash = null, setup_until = null, fails = 0, blocked_until = null
   where only_one;
  delete from private.admin_sessions where true;
  return jsonb_build_object('token', private.new_admin_session());
end $$;

create or replace function public.admin_login(password text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  gate private.admin_gate;
begin
  select * into gate from private.admin_gate for update;
  if gate.password_hash is null then return '{"error":"unset"}'; end if;
  if gate.blocked_until > now() then return '{"error":"blocked"}'; end if;
  if gate.password_hash is distinct from extensions.crypt(password, gate.password_hash) then
    update private.admin_gate
       set fails = case when gate.fails >= 9 then 0 else gate.fails + 1 end,
           blocked_until = case when gate.fails >= 9 then now() + interval '15 minutes' end
     where only_one;
    return '{"error":"wrong"}';
  end if;
  update private.admin_gate set fails = 0, blocked_until = null where only_one;
  return jsonb_build_object('token', private.new_admin_session());
end $$;
