-- 관리자 화면(/admin)이 읽는 숫자와 비밀번호 잠금 (docs/decisions.md D26)
-- 합친 숫자만 내준다. 누가 몇 시에 무엇을 했는지는 이 길로 나가지 않는다.
create extension if not exists pgcrypto with schema extensions;

-- private 스키마는 바깥(API)에서 부를 수 없다. 아래 public 함수 네 개만 드나든다
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 잠금은 한 줄뿐이다. 비밀번호와 첫 설정 링크는 되돌릴 수 없게 바꿔서만 둔다
create table if not exists private.admin_gate (
  only_one      boolean primary key default true check (only_one),
  password_hash text,
  setup_hash    text,
  setup_until   timestamptz,
  fails         int not null default 0,
  blocked_until timestamptz
);
insert into private.admin_gate default values on conflict do nothing;

create table if not exists private.admin_sessions (
  token_hash text primary key,
  expires_at timestamptz not null
);

-- 스키마가 닫혀 있어 닿을 길이 없지만, 한 겹 더 잠근다. 정책이 없으니 아래 함수(주인 권한)만 읽고 쓴다
alter table private.admin_gate enable row level security;
alter table private.admin_sessions enable row level security;

-- 비밀번호 정하는 링크를 연다: SQL Editor 에서 select private.open_admin_setup();
-- 나온 값을 /admin?setup= 뒤에 붙인다. 한 번 쓰거나 하루가 지나면 닫힌다. 비밀번호를 잊었을 때도 이것으로 다시 정한다
create or replace function private.open_admin_setup() returns text
language plpgsql security definer set search_path = '' as $$
declare
  code text := encode(extensions.gen_random_bytes(16), 'hex');
begin
  update private.admin_gate
     set setup_hash = encode(extensions.digest(code, 'sha256'), 'hex'),
         setup_until = now() + interval '1 day';
  return code;
end $$;

-- 들어온 기기에 주는 표. 30일 뒤에 다시 비밀번호를 묻는다
create or replace function private.new_admin_session() returns text
language plpgsql security definer set search_path = '' as $$
declare
  token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from private.admin_sessions where expires_at < now();
  insert into private.admin_sessions
  values (encode(extensions.digest(token, 'sha256'), 'hex'), now() + interval '30 days');
  return token;
end $$;

-- 숫자 모음. days: 며칠 치(1이면 오늘), 비우면 처음부터. 날짜는 모두 한국 시간, 시험 방문(campaign = test)은 뺀다
create or replace function private.admin_numbers(days int) returns jsonb
language sql stable security definer set search_path = '' as $$
  with span as (
    select today, case when days is null then '-infinity'::date else today - (days - 1) end as since
    from (select (now() at time zone 'Asia/Seoul')::date as today) t
  ),
  v as (
    select (created_at at time zone 'Asia/Seoul')::date as day, source
    from public.visits
    where campaign is distinct from 'test'
  ),
  b as (
    select (created_at at time zone 'Asia/Seoul')::date as day, user_id, choice
    from public.brake_events
  )
  select jsonb_build_object(
    'today', today,
    'visits', (select count(*) from v where day >= since),
    'sources', (
      select coalesce(jsonb_agg(jsonb_build_object('source', source, 'visits', n) order by n desc, source), '[]')
      from (select source, count(*) as n from v where day >= since group by source) s
    ),
    -- 목표를 처음 저장할 때 익명 로그인이 만들어진다. 나중에 목표를 고친 것은 세지 않는다
    'goals', (
      select count(*)
      from public.sleep_goals g join auth.users u on u.id = g.user_id
      where (u.created_at at time zone 'Asia/Seoul')::date >= since
    ),
    'people', (select count(distinct user_id) from b where day >= since),
    'holds', (select count(*) from b where day >= since and choice = 'hold'),
    'opens', (select count(*) from b where day >= since and choice = 'open'),
    'daily', (
      select jsonb_agg(jsonb_build_object(
        'day', d::date,
        'visits', (select count(*) from v where v.day = d::date),
        'holds', (select count(*) from b where b.day = d::date and choice = 'hold'),
        'opens', (select count(*) from b where b.day = d::date and choice = 'open')
      ) order by d)
      from generate_series(today - 13, today, interval '1 day') d
    )
  )
  from span
$$;

-- ── 바깥에서 부르는 함수 네 개 ──

-- 처음 비밀번호 정하기. 링크가 맞아야만 된다. 새로 정하면 들어와 있던 기기는 모두 나간다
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
         setup_hash = null, setup_until = null, fails = 0, blocked_until = null;
  delete from private.admin_sessions where true;
  return jsonb_build_object('token', private.new_admin_session());
end $$;

-- 들어가기. 열 번 틀리면 15분 동안 아무도 못 들어온다 (이미 들어온 기기는 그대로 쓴다)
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
           blocked_until = case when gate.fails >= 9 then now() + interval '15 minutes' end;
    return '{"error":"wrong"}';
  end if;
  update private.admin_gate set fails = 0, blocked_until = null;
  return jsonb_build_object('token', private.new_admin_session());
end $$;

create or replace function public.admin_logout(token text) returns void
language sql security definer set search_path = '' as $$
  delete from private.admin_sessions where token_hash = encode(extensions.digest(token, 'sha256'), 'hex')
$$;

-- 들어온 기기에만 숫자를 준다. 표가 없거나 끝났으면 null
create or replace function public.admin_stats(token text, days int default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  select private.admin_numbers(days)
  from private.admin_sessions
  where token_hash = encode(extensions.digest(token, 'sha256'), 'hex') and expires_at > now()
$$;

-- 함수는 만들면 누구나 부를 수 있게 열린다. 모두 닫고, 서버가 쓰는 넷만 anon 에 연다
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.admin_setup(text, text), public.admin_login(text), public.admin_logout(text), public.admin_stats(text, int)
  from public, anon, authenticated;
grant execute on function public.admin_setup(text, text), public.admin_login(text), public.admin_logout(text), public.admin_stats(text, int)
  to anon;
