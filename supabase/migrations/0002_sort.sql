-- S3 다음 날 정리하기: 정리 시각과 메모 (docs/decisions.md D5)
alter table public.worries
  add column if not exists sorted_at   timestamptz,
  add column if not exists sorted_note text check (sorted_note is null or char_length(sorted_note) <= 300);

-- 정리하지 않은 걱정을 빨리 찾기 위한 인덱스
create index if not exists worries_unsorted_idx
  on public.worries (user_id, created_at)
  where sorted_at is null;

-- RLS는 0001의 정책(본인 것만 읽기·고치기)이 새 컬럼에도 그대로 적용된다
