# 우리의 작은 집

민성과 도경 둘만 들어오는 3D 전원주택 마당. 게시판에 사진과 글을 남겨요.

- 사이트: https://potatochip92.github.io/our-little-home/
- `index.html` 화면 구성 · `world.js` 3D 마당과 캐릭터 · `app.js` 입장·게시판·실시간 연결 · `firebase-config.js` Firebase 설정
- 글과 사진은 Firebase(our-little-home-66f3a) Realtime Database에 저장되고, 두 사람 계정으로만 읽고 쓸 수 있어요.

## 기능 (2026-12-03)

- 크리스마스 마당: 큰 트리, 집 조명, 눈, 강아지(들어오면 달려와요)
- 2층 평지붕 집 + 다락방: 1층 거실·주방(아일랜드 식탁·큰 싱크대)·서재, 2층 침실, 지붕 위 다락
- 서재 책상에서 일기 쓰기, 게시판 리플, 우리 나무 물주기 기록
- 행동: 춤추기·인사하기·웃기·때리기
- `database.rules.json`: Firebase Realtime Database 보안 규칙 (콘솔 → 규칙에 붙여넣고 게시)
