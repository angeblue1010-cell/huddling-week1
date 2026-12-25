@AGENTS.md

# 새벽 제동 (브랜드 이름: 자랏)

강제 차단 대신 "지금 자면 몇 시간 몇 분"과 3초 멈춤으로 새벽 폰 루프를 끊는 수면 제동 장치. Next.js + Supabase(익명 로그인, RLS).

## 기획 문서 목록

| 문서 | 내용 |
|---|---|
| [docs/04-prd.md](docs/04-prd.md) | PRD 1페이지 (타겟, 핵심 흐름, 안 만들 것, 지킬 것) |
| [docs/05-idea.md](docs/05-idea.md) | 새벽 제동 아이디어 정리 |
| [docs/decisions.md](docs/decisions.md) | 결정 기록 D0~D27 (강제 차단 안 함, 익명 로그인, 다크·라이트 두 모드, 랜딩, 튜토리얼 등) |
| [docs/slices.md](docs/slices.md) | 버티컬 슬라이스 S1~S4 범위와 완료 기준, RLS 점검표 |
| [docs/shortcuts.md](docs/shortcuts.md) | iOS 단축어로 브레이크 띄우는 법 (앱 안 안내는 `/setup`, 두 곳을 같이 고친다) |
| [docs/mood-card.md](docs/mood-card.md) | 무드 카드 다섯 줄, 무드보드 3장, 이름·말투 |
| [docs/design.md](docs/design.md) | 디자인 시스템: 두 모드 토큰, 로고, 움직임, 컴포넌트, 화면 패턴, 키 스크린, 하지 말 것 |
| [docs/messages.md](docs/messages.md) | 빈 화면·오류·입력 오류·기다림 안내 문구 |
| [docs/test-memo.md](docs/test-memo.md) | 처음 본 사람 1명 테스트 과제와 기록 칸 |

화면을 만들거나 고칠 때는 docs/design.md의 토큰과 '하지 말 것'을 따른다. 색·간격·글자는 `app/globals.css`의 토큰만 쓰고, 다크·라이트 두 모드에서 모두 확인한다. 새 값은 먼저 `/drafts/lab`(app/drafts/lab)에서 그려 보고 정한다. 사람이 보는 문장은 존댓말(해요체) 한 문장(decisions.md D13), 빈 화면·오류 문구는 docs/messages.md에 같이 적는다.

iOS 단축어 이름 `Jarat-Instagram`·`Jarat-YouTube`·`새벽 제동 통과`(app/brake/target.ts)는 사용자 폰의 단축어와 맞춰야 하므로 브랜드 이름이 바뀌어도 그대로 둔다. 앞의 둘은 `scripts/make-shortcuts.py`가 만드는 파일 이름과도 같아야 한다.
