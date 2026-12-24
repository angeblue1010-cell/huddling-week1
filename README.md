# 🌙 자랏

강제 차단 대신 "지금 자면 몇 시간 몇 분 잘 수 있는지"를 보여 주고, 인스타·유튜브를 열기 전 3초 멈춤으로 생각·폰 루프를 끊는 수면 제동 장치입니다. ([아이디어 정리](docs/05-idea.md)) 2주차까지의 이름은 '새벽 제동'이었습니다.

**실제 화면:** https://saebyeok-brake.vercel.app (폰 화면 기준, 컴퓨터로 열면 폰 틀 안에 뜸. 다크·라이트는 기기 설정을 따름)

**랜딩:** https://saebyeok-brake.vercel.app (언제 열어도 랜딩이 먼저 보입니다. 목표를 정한 뒤에는 버튼이 '오늘 밤 보기'로 바뀝니다)

## 3주차: 브랜딩과 디자인 시스템

이름을 **자랏**으로 정하고(말투는 12/17에 반말에서 존댓말 해요체로 바꿈), 무드 카드 → 디자인 규칙 → 키 스크린 5개·랜딩 → 빈 화면·오류 안내 → 처음 본 사람 테스트 순서로 디자인을 입혔습니다.

| 단계 | 한 일 | 결과물 |
|---|---|---|
| 1. 무드 카드로 브랜드 방향 정하기 | 타겟 · 키워드 3개(담백한·또렷한·심플한) · 레퍼런스(Luma·Vercel) · 컬러 3개 · 글꼴(Pretendard) | [무드 카드 다섯 줄 · 무드보드 3장](docs/mood-card.md) |
| 2. 디자인 규칙 쓰기 | 9가지 질문(여백·묶기·모서리·글자·숫자·주색·보조 버튼·있음/없음 표시·결과 알림)으로 고르고, 다크·라이트 토큰으로 정리 | [docs/design.md](docs/design.md) |
| 3. 키 스크린 5개 + 랜딩 + 배포 | 키 스크린: 목표 정하기 · 카운트다운 · 3초 멈춤 · 결과 · 주간 기록 / 랜딩: 민트 첫 화면(3초 멈춤 목업) + 핵심 기능 3개(움직이는 아이폰 목업) + 시작하기 한 번 더 | [배포 링크](https://saebyeok-brake.vercel.app) · [랜딩](https://saebyeok-brake.vercel.app/intro) · 아래 화면 |
| 4. 빈 화면·오류 안내 챙기기 | 기록 없음 · 불러오기 실패 · 오류 · 없는 주소 · 불러오는 중 · 마지노선 넘김 · 입력 오류 | [안내 문구](docs/messages.md) |
| 5. 처음 본 사람 1명 테스트 | 과제 6개와 관찰·질문 기록 칸 | [테스트 메모](docs/test-memo.md) (아직 진행 전) |

- 부품과 모든 상태 화면은 실험실에서 로그인 없이 볼 수 있습니다: [/drafts/lab](https://saebyeok-brake.vercel.app/drafts/lab) (`?screen=brake`, `week-empty`, `error` 등)
- 바뀐 결정: 다크·라이트 두 모드(D9), 처음 온 사람에게 랜딩(D10), 랜딩 기능 3개·빠진 상태 화면 채우기(D11), 앱 화면 전체 다시 다듬기(D12), 존댓말(D13), 실제 폰 높이·누름 반응 마감(D14), 낮 화면·불 끄기 등 빠진 상태(D15), 앱 안 설정 안내(D16), 눌러 보는 튜토리얼(D17), 만졌을 때의 느낌(D18), 첫 주소는 언제나 랜딩(D19), 로고 `자랏.`(D20), 앱 아이콘은 `자랏.`·양은 앱에 넣지 않음(D21) → [docs/decisions.md](docs/decisions.md)

### 키 스크린 5개

아래 그림은 모두 12/18에 배포된 화면을 찍은 것입니다. 숫자는 예시 데이터(밤 11시 40분 기준)입니다.

![키 스크린 5개, 다크](docs/screenshots/jarat-key-dark.jpg)

![키 스크린 5개, 라이트](docs/screenshots/jarat-key-light.jpg)

### 실제 폰 높이에서

사파리의 주소창·도구 막대가 보이면 화면이 훨씬 낮습니다(아이폰 SE는 높이 553쯤, 기본 크기는 659쯤). 그 높이에서도 목표 정하기 · 카운트다운 · 3초 멈춤이 스크롤 없이 한 화면에 담기도록 간격을 두 단계로 줄였습니다. 크롬에서 같은 크기로 재어 확인했고, 실제 아이폰 사파리에서는 아직 확인하지 못했습니다.

![실제 폰 높이, SE와 기본](docs/screenshots/jarat-real-heights.jpg)

### 랜딩

[saebyeok-brake.vercel.app](https://saebyeok-brake.vercel.app) · 첫 주소는 언제나 랜딩입니다.

![랜딩 전체, 다크·라이트](docs/screenshots/jarat-landing.jpg)

![랜딩 PC 폭, 다크·라이트](docs/screenshots/jarat-landing-pc.jpg)

### 기다림·빈 화면·오류

![상태 화면, 라이트](docs/screenshots/jarat-states-light.jpg)

![상태 화면, 다크](docs/screenshots/jarat-states-dark.jpg)

상태 화면 14개: 빈 화면 5개(기록 없음 · 못 멈춘 주 · 로그인 없음 · 목표 없음 · 없는 주소), 오류 4개(기록 못 불러옴 · 목표 못 불러옴 · 예상 못 한 오류 · 기록 못 남김), 마지노선 넘김, 불러오는 중 4개. 3초 멈춤의 목표 없음 · 목표 못 불러옴은 둘 다 '그래도 열기'로 원래 앱을 열 수 있습니다.

### 컴퓨터로 열면

폭이 넓은 화면에서는 폰 틀 안에 띄웁니다.

![컴퓨터 화면, 라이트](docs/screenshots/jarat-desktop-light.jpg)

![컴퓨터 화면, 다크](docs/screenshots/jarat-desktop-dark.jpg)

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
2. SQL Editor 에서 `supabase/migrations/` 의 SQL 5개를 순서대로 실행한다.
3. `.env.example` 을 `.env.local` 로 복사해 URL과 publishable key 를 넣는다.
4. `npm install && npm run dev`
5. 숫자를 보는 `/admin`은 비밀번호를 한 번 정해야 열린다. SQL Editor 에서 `select private.open_admin_setup();` 을 실행하고, 나온 값을 `/admin?setup=` 뒤에 붙여 연다.

### RLS 점검

```bash
npm run rls:check
```

익명 사용자 A·B를 만들어 B가 A의 목표·브레이크 기록·주간 기록을 읽기·고치기·대신 쓰기 하려 할 때 모두 막히는지, 브레이크 기록은 본인도 고치거나 지울 수 없는지, 채널별 방문 기록을 앱에서 읽을 수 없는지 18가지를 확인합니다. SQL Editor 에서 [supabase/rls-check.sql](supabase/rls-check.sql) 을 실행하면 정책 목록을 볼 수 있습니다.

### 화면 (2주차 당시, 디자인 입히기 전)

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
| [docs/01-market.md](docs/01-market.md) | 시장 조사 |
| [docs/03-domain-story.md](docs/03-domain-story.md) | 도메인 스토리 (As-is → To-be) |
| [docs/04-prd.md](docs/04-prd.md) | PRD 1페이지 초안 (허들링, 2주차에 새벽 제동으로 방향 전환) |

인터뷰 원문(본인 인터뷰 #0, 인터뷰이 A 정리, 설문지)은 개인 이야기가 담겨 있어 공개 저장소에서 뺐습니다.
