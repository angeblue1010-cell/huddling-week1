-- Supabase SQL Editor 에서 실행: 새벽 제동 테이블의 RLS 상태와 정책 목록
select
  c.relname                    as "테이블",
  c.relrowsecurity             as "RLS 켜짐",
  p.polname                    as "정책",
  case p.polcmd when 'r' then 'SELECT' when 'a' then 'INSERT' when 'w' then 'UPDATE' when 'd' then 'DELETE' else 'ALL' end as "동작",
  pg_get_expr(p.polqual, p.polrelid)      as "USING",
  pg_get_expr(p.polwithcheck, p.polrelid) as "WITH CHECK"
from pg_class c
left join pg_policy p on p.polrelid = c.oid
where c.relnamespace = 'public'::regnamespace and c.relname in ('sleep_goals', 'brake_events', 'visits')
order by "테이블", "동작";
