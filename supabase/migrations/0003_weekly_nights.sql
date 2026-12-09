-- S4 주간 방어 기록: 브레이크 기록을 '밤' 단위로 묶는다 (docs/decisions.md D6)
-- 밤 = 한국 시간 정오 ~ 다음 날 정오. 새벽 2시 기록은 전날 밤으로 센다.
-- 지킨 수면시간 = 그 밤 마지막으로 '폰 내려놓기'를 고른 순간 남아 있던 수면시간
create or replace view public.weekly_nights
with (security_invoker = true) as  -- 보는 사람 권한으로 실행 → brake_events 의 RLS 가 그대로 적용
select
  user_id,
  ((created_at at time zone 'Asia/Seoul') - interval '12 hours')::date as night,
  count(*) filter (where choice = 'hold')                              as holds,
  count(*) filter (where choice = 'open')                              as opens,
  (array_agg(sleep_left_minutes order by created_at desc)
     filter (where choice = 'hold'))[1]                                as kept_minutes
from public.brake_events
group by user_id, night;

revoke all on public.weekly_nights from anon;
grant select on public.weekly_nights to authenticated;
