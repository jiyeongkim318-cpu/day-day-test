# day day 개발 문서

친구 4명이 쓰는 비공개 생활 기록 웹앱 **day day**의 개발 문서입니다.
ChatGPT, Claude, 사람이 모두 이 폴더를 기준으로 삼습니다.

- 마지막 갱신: 2027-01-01
- 현재 단계: 9-3 시험판 완성, 9-4 생각 지도 시작 전 ([STATUS.md](STATUS.md))

## 읽는 순서

1. [STATUS.md](STATUS.md): 지금 어디까지 왔는지, 앱 버전
2. [PRINCIPLES.md](PRINCIPLES.md): 바꾸면 안 되는 핵심 원칙
3. [ROADMAP.md](ROADMAP.md): 전체 단계와 다음 순서
4. [FEATURES.md](FEATURES.md): 작업할 기능의 명세
5. [DESIGN_GUIDE.md](DESIGN_GUIDE.md): 화면을 만들 때
6. [DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md): 코드를 만들 때
7. [TESTING.md](TESTING.md): 시험하고 보고할 때
8. [DECISIONS.md](DECISIONS.md): 왜 이렇게 정했는지 확인할 때
9. [BACKLOG.md](BACKLOG.md): 아직 정하지 않은 것

교차검증을 할 때는 STATUS, TESTING, 해당 기능의 FEATURES 순서로 읽으면 됩니다.

## 문서 사이의 우선순위

- 내용이 충돌하면 [DECISIONS.md](DECISIONS.md)에서 **날짜가 가장 늦은 합의**를 따릅니다.
- FEATURES와 DESIGN_GUIDE에는 현재 유효한 내용만 씁니다. 바뀐 내용의 이전 모습은 DECISIONS에 남깁니다.
- BACKLOG에 있는 것은 합의가 아닙니다. 사용자가 확정하기 전에는 구현하지 않습니다.
- [archive/2026-12-31-full-plan.md](archive/2026-12-31-full-plan.md)는 정리 전 원문 보관본입니다. 수정하지 않고 근거를 찾을 때만 씁니다.

## 갱신 규칙 (필수 절차)

새 합의, 구현, 수정, 시험이 생기면 작업을 마칠 때 아래 문서를 함께 고칩니다. 별도 요청이 없어도 합니다.

| 일어난 일 | 고칠 문서 |
|---|---|
| 새 합의나 변경 | DECISIONS에 날짜와 함께 추가하고, FEATURES·DESIGN_GUIDE·PRINCIPLES의 해당 부분 수정 |
| 기능 구현·수정 | STATUS, FEATURES, 필요하면 DEVELOPMENT_GUIDE |
| 시험 실행 | TESTING (통과·실패·시간 초과·미실행 구분) |
| 단계 완료·순서 변경 | ROADMAP, STATUS |
| 새 아이디어, 보류 | BACKLOG |
| BACKLOG 항목 확정 | BACKLOG에서 빼고 DECISIONS와 FEATURES로 이동 |

- DECISIONS의 지난 항목은 지우거나 고쳐 쓰지 않습니다. 대체된 항목에는 `→ 대체됨`을 표시합니다.
- 실행하지 않은 시험을 통과로 적지 않습니다.
- 앱 버전은 앱 설정 맨 아래의 번호(6자리)를 씁니다. 파일 검증용 해시와 구분합니다.

## 작성 주체와 승인 구분 (필수)

- 새 변경 이력에는 한국 시간 기준 날짜, 작성 주체(ChatGPT / Claude / 사용자), 변경 내용, 승인 상태를 표시합니다. 사용자가 승인한 경우 최종 결정권자는 사용자로 명시합니다.
- AI가 제안하거나 작성한 내용만으로 사용자 승인으로 간주하지 않습니다. 미확정 제안은 BACKLOG에 둡니다.
- GitHub 커밋 메시지는 `[ChatGPT]`, `[Claude]`, `[사용자]` 중 실제 작업 주체에 해당하는 접두사로 시작합니다.
- 본문은 통합된 최신 내용으로 유지하고 문장마다 작성자를 붙이지 않습니다. 기존 이력의 작성 주체를 추측하여 소급 기재하지 않습니다.

## 문서에 넣지 않는 것

실명과 별명, 이메일, 초대 코드, 비밀번호, 복구 코드, API 키, 서버 주소, 사용자 ID, 실제 기록·사진·백업 내용.
시험 예시는 지어낸 문장만 씁니다.
