# 허들링 — 불면 어플

잠 못 드는 사람이 곱씹는 생각이 떠오르면 영상 대신 걱정을 내려놓고 눈을 감게 하는 서비스입니다.

## 2주차: 버티컬 슬라이스 MVP

| 문서 | 내용 |
|---|---|
| [docs/decisions.md](docs/decisions.md) | 결정 기록 (왜 슬라이스로, 왜 익명 로그인, 왜 RLS) |
| [docs/slices.md](docs/slices.md) | 슬라이스 4개의 범위와 완료 기준, RLS 점검표 |

| 슬라이스 | 코드 | DB |
|---|---|---|
| S1 들어오기 | [app/start](app/start) | Supabase 익명 로그인 |
| S2 걱정 내려놓기 | [app/letgo](app/letgo) | [0001_worries.sql](supabase/migrations/0001_worries.sql) |
| S3 다음 날 정리하기 | [app/sort](app/sort) | [0002_sort.sql](supabase/migrations/0002_sort.sql) |
| S4 잠든 시각 적기 | [app/morning](app/morning) | [0003_slept_at.sql](supabase/migrations/0003_slept_at.sql) |

### 실행

1. Supabase 프로젝트를 만들고 **Authentication → Sign In / Providers → Anonymous sign-ins** 를 켠다.
2. SQL Editor 에서 `supabase/migrations/` 의 SQL 3개를 순서대로 실행한다.
3. `.env.example` 을 `.env.local` 로 복사해 URL과 publishable key 를 넣는다.
4. `npm install && npm run dev`

### RLS 점검

```bash
npm run rls:check
```

익명 사용자 A·B를 만들어 B가 A의 걱정을 읽기·고치기·지우기·대신 쓰기 하려 할 때 모두 막히는지 확인합니다. SQL Editor 에서 [supabase/rls-check.sql](supabase/rls-check.sql) 을 실행하면 정책 목록을 볼 수 있습니다.

### 캡처

| 슬라이스별 커밋 | RLS 정책 (Supabase) | RLS 점검 결과 |
|---|---|---|
| ![커밋](docs/screenshots/01-github-commits.jpg) | ![정책](docs/screenshots/02-rls-policies.jpg) | ![점검](docs/screenshots/03-rls-check.jpg) |

## 1주차: 리포트 (2026-12-03)

| 파일 | 내용 |
|---|---|
| [docs/00-self.md](docs/00-self.md) | 인터뷰 #0 — 창업자 본인 (비교 기준용) |
| [docs/01-market.md](docs/01-market.md) | 시장 조사 |
| [docs/interview.md](docs/interview.md) | 인터뷰 설문지 (7문항) |
| [docs/02-interview.md](docs/02-interview.md) | 인터뷰 정리 #01 — 인터뷰이 A |
| [docs/03-domain-story.md](docs/03-domain-story.md) | 도메인 스토리 (As-is → To-be) |
| [docs/04-prd.md](docs/04-prd.md) | PRD 1페이지 초안 |
