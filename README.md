# 🌙 새벽 제동

강제 차단 대신 "지금 자면 몇 시간 몇 분 잘 수 있는지"를 보여 주고, 인스타·유튜브를 열기 전 3초 멈춤으로 생각·폰 루프를 끊는 수면 제동 장치입니다. ([아이디어 정리](docs/05-idea.md))

## 2주차: 버티컬 슬라이스 MVP

| 문서 | 내용 |
|---|---|
| [docs/decisions.md](docs/decisions.md) | 결정 기록 (왜 방향을 바꿨나, 왜 웹으로 먼저, 왜 강제로 막지 않나, RLS) |
| [docs/slices.md](docs/slices.md) | 슬라이스 4개의 범위와 완료 기준, RLS 점검표 |
| [docs/shortcuts.md](docs/shortcuts.md) | iOS 단축어 자동화로 브레이크 띄우는 법 |

| 슬라이스 | 화면 | 코드 | DB |
|---|---|---|---|
| S1 목표 설정 | 기상 시각·최소 수면시간 → 마지노선 자동 계산 | [app/goal](app/goal) | [0001_sleep_goals.sql](supabase/migrations/0001_sleep_goals.sql) |
| S2 카운트다운 | "지금 자면 N시간 M분", 마지노선까지 남은 시간 | [app/countdown](app/countdown) | (S1 읽기) |
| S3 3초 멈춤 브레이크 | 3초 동안 숫자만 → 폰 내려놓기 / 그래도 열기 | [app/brake](app/brake) | [0002_brake_events.sql](supabase/migrations/0002_brake_events.sql) |
| S4 주간 방어 기록 | 참은 횟수·지킨 수면시간 | [app/week](app/week) | [0003_weekly_nights.sql](supabase/migrations/0003_weekly_nights.sql) |

### 실행

1. Supabase 프로젝트를 만들고 **Authentication → Sign In / Providers → Allow anonymous sign-ins** 를 켠다.
2. SQL Editor 에서 `supabase/migrations/` 의 SQL 3개를 순서대로 실행한다.
3. `.env.example` 을 `.env.local` 로 복사해 URL과 publishable key 를 넣는다.
4. `npm install && npm run dev`

### RLS 점검

```bash
npm run rls:check
```

익명 사용자 A·B를 만들어 B가 A의 목표·브레이크 기록·주간 기록을 읽기·고치기·대신 쓰기 하려 할 때 모두 막히는지, 브레이크 기록은 본인도 고치거나 지울 수 없는지 14가지를 확인합니다. SQL Editor 에서 [supabase/rls-check.sql](supabase/rls-check.sql) 을 실행하면 정책 목록을 볼 수 있습니다.

### 화면

| S1 목표 설정 | S2 카운트다운 | S3 3초 브레이크 | S4 주간 기록 |
|---|---|---|---|
| ![](docs/screenshots/app-s1-goal.jpg) | ![](docs/screenshots/app-s2-countdown.jpg) | ![](docs/screenshots/app-s3-brake.jpg) | ![](docs/screenshots/app-s4-week.jpg) |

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
| [docs/04-prd.md](docs/04-prd.md) | PRD 1페이지 초안 (허들링, 2주차에 새벽 제동으로 방향 전환) |
