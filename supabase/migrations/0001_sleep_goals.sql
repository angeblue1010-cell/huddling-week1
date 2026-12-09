-- S1 목표 설정: 사람 1명당 수면 목표 1줄 (docs/decisions.md D6, D7)
create table if not exists public.sleep_goals (
  user_id           uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  wake_time         time not null,
  min_sleep_minutes int  not null check (min_sleep_minutes between 180 and 720),
  updated_at        timestamptz not null default now()
);

-- 본인 말고 아무도 볼 수 없다
alter table public.sleep_goals enable row level security;

revoke all on public.sleep_goals from anon;
grant select, insert, update, delete on public.sleep_goals to authenticated;

create policy "sleep_goals: 본인 것만 읽기"
  on public.sleep_goals for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "sleep_goals: 본인 이름으로만 쓰기"
  on public.sleep_goals for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "sleep_goals: 본인 것만 고치기"
  on public.sleep_goals for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "sleep_goals: 본인 것만 지우기"
  on public.sleep_goals for delete to authenticated
  using ((select auth.uid()) = user_id);
