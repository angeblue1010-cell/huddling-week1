-- 채널별 방문 기록: 어느 채널 링크(utm)로 들어왔는지만 센다 (docs/decisions.md D22)
-- 누구인지는 남기지 않는다. user_id·IP·기기 정보 칸이 없고, 수면 목표·브레이크 기록과 이어지지 않는다.
create table if not exists public.visits (
  id         bigint generated always as identity primary key,
  source     text not null default 'direct' check (source ~ '^[a-z0-9][a-z0-9._-]{0,39}$'),  -- threads, instagram, youtube … 표시 없는 방문은 direct
  medium     text check (medium ~ '^[a-z0-9][a-z0-9._-]{0,39}$'),
  campaign   text check (campaign ~ '^[a-z0-9][a-z0-9._-]{0,39}$'),
  page       text not null check (page in ('/', '/try')),
  created_at timestamptz not null default now()
);

alter table public.visits enable row level security;

-- 앱은 쓰기만 한다. 읽기·고치기·지우기는 누구에게도 주지 않고, 숫자는 Supabase 관리 화면에서만 본다
revoke all on public.visits from anon, authenticated;
grant insert (source, medium, campaign, page) on public.visits to anon;

create policy "visits: 쓰기만"
  on public.visits for insert to anon
  with check (true);

-- 관리 화면에서 보는 표: 날짜(한국 시간)·채널·캠페인별 방문 수
create or replace view public.visits_by_channel
with (security_invoker = true) as
select
  (created_at at time zone 'Asia/Seoul')::date as day,
  source,
  campaign,
  count(*)                                     as visits
from public.visits
group by day, source, campaign
order by day desc, visits desc;

revoke all on public.visits_by_channel from anon, authenticated;
