-- S3 3초 멈춤 브레이크: 브레이크 1번 = 1줄. 쌓기만 하고 고치거나 지울 수 없다 (docs/decisions.md D6, D7)
create table if not exists public.brake_events (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null default auth.uid() references auth.users (id) on delete cascade,
  app                text not null check (app in ('instagram', 'youtube', 'other')),
  choice             text not null check (choice in ('hold', 'open')),  -- hold: 폰 내려놓기, open: 그래도 열기
  sleep_left_minutes int  not null check (sleep_left_minutes between 0 and 1440),
  created_at         timestamptz not null default now()
);

create index if not exists brake_events_user_created_idx
  on public.brake_events (user_id, created_at desc);

alter table public.brake_events enable row level security;

-- 로그인 안 한 요청은 아무것도 못 한다. 로그인한 사람도 읽기·쓰기만 (고치기·지우기 권한 없음)
revoke all on public.brake_events from anon, authenticated;
grant select, insert on public.brake_events to authenticated;

create policy "brake_events: 본인 것만 읽기"
  on public.brake_events for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "brake_events: 본인 이름으로만 쓰기"
  on public.brake_events for insert to authenticated
  with check ((select auth.uid()) = user_id);
