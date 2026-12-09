-- S2 걱정 내려놓기: worries 테이블 + RLS (docs/decisions.md D5, D6)
create table if not exists public.worries (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content    text not null check (char_length(btrim(content)) between 1 and 500),
  created_at timestamptz not null default now()
);

create index if not exists worries_user_created_idx
  on public.worries (user_id, created_at desc);

-- 본인 말고 아무도 볼 수 없다 (PRD 지킬 것 3)
alter table public.worries enable row level security;

-- 로그인하지 않은 요청(anon)에는 아무 권한도 주지 않는다
revoke all on public.worries from anon;
grant select, insert, update, delete on public.worries to authenticated;

create policy "worries: 본인 것만 읽기"
  on public.worries for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "worries: 본인 이름으로만 쓰기"
  on public.worries for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "worries: 본인 것만 고치기"
  on public.worries for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "worries: 본인 것만 지우기"
  on public.worries for delete to authenticated
  using ((select auth.uid()) = user_id);
