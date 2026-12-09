-- S4 잠든 시각 적기: 본인이 적은 잠든 시각(추정) (docs/decisions.md D5)
alter table public.worries
  add column if not exists slept_at timestamptz;

alter table public.worries
  drop constraint if exists worries_slept_after_created;
alter table public.worries
  add constraint worries_slept_after_created check (slept_at is null or slept_at >= created_at);

-- 핵심 지표: 내려놓은 뒤 몇 분 만에 잠들었나. security_invoker라 RLS가 그대로 적용된다.
create or replace view public.sleep_results
with (security_invoker = true) as
select
  id,
  user_id,
  created_at,
  slept_at,
  round(extract(epoch from (slept_at - created_at)) / 60)::int as minutes_to_sleep,
  (slept_at - created_at) <= interval '15 minutes'           as within_15min
from public.worries
where slept_at is not null;

revoke all on public.sleep_results from anon;
grant select on public.sleep_results to authenticated;
