# 작업 기록 (WORKLOG)

프레임스토리 포트폴리오 사이트 제작 기록. 최종 갱신 **2026-08-11**

관련 문서 — [README.md](README.md) 운영 방법 · [TITLES-REVIEW.md](TITLES-REVIEW.md) 제목 검증 결과

---

## 현재 상태

| 항목 | 상태 |
|---|---|
| 사이트 제작 | ✅ 완료 (원페이지 정적 사이트, 영상 25편) |
| 제목 검증 | ✅ 25편 전부 oEmbed 조회 완료 — **6건 확인 요청 중** |
| 로컬 동작 확인 | ✅ 완료 (필터·모달·반응형·폴백) |
| Git 커밋 | ✅ 완료 (커밋 3개) |
| **GitHub push** | ⛔ **대기** — `gh` CLI 미설치, 계정 인증 필요 |
| **Vercel 배포** | ⛔ **대기** — 계정 인증 필요 |
| 프로덕션 URL | ❌ 없음 (배포 후 확정) |
| 커스텀 도메인 | ❌ 미구입 |

> ⛔ 표시된 두 단계는 **계정 인증이 필요해 대신 진행하지 않았습니다.** 절차는 README「배포」에 정리돼 있습니다.

---

## 만든 것

기존 Google Sites 페이지를 대체하는, 제작사·업체에 링크 하나로 뿌릴 수 있는 원페이지 사이트.

```
index.html (207줄)  styles.css (708줄)  main.js (399줄)  data/works.json (25편)
+ og-image.jpg / favicon(.ico·.svg·apple-touch) / robots.txt / sitemap.xml / vercel.json
```

- **빌드 도구 없음.** 프레임워크·번들러 없이 순수 HTML/CSS/JS. 파일을 그대로 올리면 동작합니다.
- **영상 데이터는 `data/works.json` 한 곳에.** 비개발자가 객체 하나만 추가하면 항목이 늘어납니다.
- **구성**: Hero(대표 영상 풀블리드) → Works(카테고리 필터 + 카드 그리드) → Contact
- **카테고리 탭 3개**: `SKETCH`(13) / `DOCUMENTARY`(2) / `MINISTRY`(10) — **기본 선택은 SKETCH**
  라벨은 `works.json`의 `categories` 한 곳에서만 관리 → `MINISTRY` → `CHURCH` 변경은 한 줄 수정
- **딥링크**: `#works?cat=ministry` 로 특정 탭이 열린 채 공유 가능
  (교회엔 ministry 링크, 업체엔 sketch 링크를 보내는 용도)
- **반응형**: 데스크탑 3열 / 태블릿 2열 / 모바일 1열
- **다크 전용**, 텍스트 대비 WCAG AA 충족

### 성능·접근성에서 신경 쓴 부분

- **iframe은 클릭 전까지 절대 로드하지 않습니다.** 목록은 썸네일 이미지만 → 첫 로딩이 가볍습니다.
- 모달을 닫으면 iframe을 DOM에서 제거 → 재생이 확실히 멈춥니다.
- 썸네일 `maxresdefault` → 실패 시 `hqdefault` 자동 폴백 (업로드 직후 영상 대응)
- 이미지 lazy loading, 카드 진입 시 페이드인
- 키보드 탐색·스크린리더 대응, `prefers-reduced-motion` 존중

---

## 주요 결정과 근거

### 1. 제목은 전부 oEmbed로 재확인했습니다

기존 Google Sites 제목이 임베드와 어긋났을 가능성이 있어, 25편 전부 YouTube oEmbed API로 원본 제목을 조회했습니다.

**결과: 한 칸 밀린 것은 아니었습니다.** 다만 원본 제목에 **없는 정보가 덧붙어 있던 항목이 6건**이었습니다.
근거가 없어 넣지 않았고, 사실이면 반영합니다. → **[TITLES-REVIEW.md](TITLES-REVIEW.md) 참고**

- "아산"(이순신 축제), "홈플러스"(두드림), "동작구청"(함께하자 GO!), "Save Our Spirit"(SOS) 등
- 두드림·함께하자GO!는 참고 제목이 **2024**였으나 실제 업로드는 **2025-06-26**
- `year`는 제목에 연도가 있으면 그 값을, 없으면 업로드 연도를 썼습니다
- `client`는 채널·제목으로 확실한 13편만 채우고 12편은 비웠습니다 (추측하지 않음)
- 중복이던 `3d-7FZJOsQ4`는 1건만 남겨 ministry로 배정

### 2. 대표 영상은 마피아42 × 한양대

처음엔 이순신 축제로 잡았다가, 요청에 따라 **마피아42 × 한양대(`2KXIKStzhJM`)** 로 변경했습니다.

이 썸네일은 클라이언트가 만든 게임 프로모션 아트워크라 **하단 3분의 1에 "한양대 저격" 자막이 박혀** 있었고,
그대로 쓰면 히어로 카피·버튼 뒤에 자막이 겹쳐 보였습니다. 그래서 **자막 위쪽만 쓰도록 처리**했습니다.

- **히어로**: 위에서부터 1.5배 확대해 아래쪽을 잘라냄 (`--hero-zoom`).
  어떤 화면 비율에서도 이미지 위쪽 66.7%까지만 노출 → 자막(71%부터)이 절대 안 들어옵니다.
  마피아42 로고도 함께 잘립니다. 확대로 인한 화질 저하는 배경이 불투명도 0.38 + 스크림 뒤에 깔려 눈에 띄지 않습니다.
- **og 이미지**: 자막 위쪽 영역만 **원본 해상도 그대로** 잘라 쓰고(업스케일 없음), 아래에 시네마틱 바를 두어 워드마크를 올렸습니다.
  억지로 늘리면 1.6배 업스케일이 필요해 화질이 상하므로 택하지 않았습니다.
- 이전 이순신 버전 og 이미지는 `assets/og-image-lee.jpg`로 보관돼 있습니다.

> ⚠️ **대표 영상을 또 바꾸면 og 이미지도 같이 바꿔야 합니다.** 히어로는 `works.json`만 고치면 자동으로 따라오지만
> og 이미지는 별도 파일입니다. 방법은 README「대표 영상(히어로) 바꾸기」에 명령어까지 적어뒀습니다.

### 3. 공유(카톡) 최적화

카톡·메일로 링크를 뿌리는 게 주 용도라 여기에 비중을 뒀습니다.

- Open Graph 전체 + Twitter `summary_large_image`, og 이미지 1200×630
- `<title>`, meta description, JSON-LD 구조화 데이터
- favicon(.ico 16/32/48/64 + SVG + apple-touch-icon) — 외부 도구 없이 직접 생성
- robots.txt, sitemap.xml
- **카톡은 링크 미리보기를 자체 캐시**하므로, 배포·이미지 교체 후엔 카카오 디버거에서 캐시를 지워야 합니다 → README에 절차 정리

---

## 검증한 내용

로컬 서버(`python3 -m http.server`)로 브라우저에서 직접 확인했습니다.

- ✅ 카테고리 필터 3개 전환 / 개수 표기 정확 (SKETCH 13 · DOCUMENTARY 2 · MINISTRY 10)
- ✅ 최초 진입 시 SKETCH 선택 + 카드 13장만 렌더링 (ALL 시절 25장 대비 초기 부하 감소)
- ✅ 탭 전환 시 필터 바가 헤더 바로 아래로 스크롤 (히어로까지 올라가지 않음)
- ✅ 모바일에서 탭 3개 한 줄 배치 (390px 기준 가장 넓은 DOCUMENTARY가 칼럼 폭 116.7px 중 102.5px)
- ✅ 모달 재생 / ESC / 모달 밖 클릭 닫힘 / 닫으면 iframe 제거되어 재생 정지
- ✅ 딥링크 `#works?cat=documentary` 새로고침 진입 시 해당 탭 선택 + 스크롤
- ✅ 썸네일 폴백 — 일부러 404를 내서 `hqdefault`로 넘어가는 것 확인
- ✅ 모바일 폭에서 레이아웃 안 깨짐, 가로 스크롤 없음 (390px 기준 워드마크·본문 폭 계산 검증)
- ✅ 히어로 자막 잘림 — 데스크탑/모바일 양쪽에서 노출 비율 확인
- ✅ 콘솔 에러 0건

### 검증 중 발견해서 고친 것

| 문제 | 처리 |
|---|---|
| 세로가 짧은 화면에서 라이트박스 캡션이 잘림 | 프레임 크기를 뷰포트 높이에 맞춰 제한 |
| `<button>` 안에 `<h3>`·`<div>` → HTML 규격 위반 | `article` + 카드 전체로 늘린 트리거 버튼 구조로 교정 |
| 히어로에 클라이언트 자막이 겹쳐 보임 | 위 「2번」 참고 |
| 모바일에서 sticky 필터바 뒤로 카드가 비쳐 보임 | 배경 그라데이션 불투명 구간 확대 |
| 4편의 `maxresdefault` 부재 | 폴백 구현 (이후 유튜브가 생성해 현재는 전부 존재) |

---

## 남은 작업

**1. GitHub push** — `gh` CLI가 없어 레포 생성부터 직접 하셔야 합니다.
```bash
cd ~/framestory-portfolio
git remote add origin https://github.com/<계정>/framestory-portfolio.git
git branch -M main && git push -u origin main
```

**2. Vercel 배포** — vercel.com 로그인 → Add New Project → 레포 Import → Framework **Other** → Deploy.
이후로는 push만 하면 자동 배포됩니다.

**3. 배포 후 URL 교체 (중요)** — 지금은 `https://framestory-portfolio.vercel.app` 이 임시로 들어가 있습니다.
실제 주소가 다르면 `index.html`(og:url·og:image·twitter:image·canonical), `robots.txt`, `sitemap.xml`, `README.md`
**4곳**을 바꿔야 카톡 썸네일이 정상 동작합니다. 그 뒤 카카오 디버거에서 캐시 초기화.

**4. 제목 6건 확인** — [TITLES-REVIEW.md](TITLES-REVIEW.md) 상단 표. 알려주시면 반영합니다.

**5. 도메인** — 미구입. 연결 절차와 후보 5개는 README 하단에 정리해뒀습니다.
(`framestory.kr` / `.co.kr` / `.film` / `.studio` / `framestoryfilm.com` — **등록 가능 여부는 확인 필요**)

---

## 커밋 이력

| 커밋 | 내용 |
|---|---|
| `42cc736` | FRAME STORY 포트폴리오 사이트 (최초 구축) |
| `5cfc857` | 카드 마크업을 유효한 HTML로 교정 + 라이트박스 높이 수정 |
| `4d0617d` | 대표 영상을 마피아42 × 한양대로 변경 (og 이미지 재제작, 히어로 크롭) |
