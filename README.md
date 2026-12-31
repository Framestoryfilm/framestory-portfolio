# FRAME STORY — 포트폴리오 사이트

영상 감독 **임성열 / 프레임스토리** 포트폴리오 원페이지 사이트.
빌드 도구 없는 순수 정적 사이트입니다. HTML / CSS / JS 파일을 그대로 올리면 끝입니다.

**프로덕션 URL:** <https://framestory-portfolio.vercel.app>
**레포:** <https://github.com/Framestoryfilm/framestory-portfolio>

---

## 영상 추가하는 방법 (3줄)

1. `data/works.json`의 `works` 배열에 객체를 하나 추가한다. (아래 형식 그대로 복사해서 값만 교체)
2. **GitHub Desktop**에서 커밋 메시지를 적고 `Commit to main` → `Push origin`.
3. Vercel이 push를 감지해 **자동으로 배포**한다. 1분쯤 뒤 새로고침하면 올라와 있다.

```json
{
  "videoId": "여기에_유튜브_영상ID",
  "title": "행사명",
  "subtitle": "부제 (없으면 null)",
  "rawTitle": "유튜브 원본 제목 그대로",
  "client": "발주처 (확실하지 않으면 null)",
  "year": "2026",
  "category": "sketch",
  "featured": false
}
```

- **videoId**: `https://youtu.be/`**`abc123XYZ`** 또는 `youtube.com/watch?v=`**`abc123XYZ`** 의 굵은 부분.
- **category**: `sketch` / `documentary` / `ministry` 중 하나. (`categories` 배열에 있는 `id` 값)
- **배열 순서 = 화면에 보이는 순서**입니다. 위로 올릴수록 앞에 나옵니다.
- **여러 탭 노출 · 고정 순서 (3줄 요약)**
  1. `"category"`는 문자열 하나(`"sketch"`) 또는 배열(`["ministry", "sketch"]`). 배열이면 적힌 탭 **모두**에 나오고 배지 개수에도 각각 포함됩니다. (항목은 한 번만 적습니다. 같은 videoId를 두 번 넣지 마세요.)
  2. `"order"`(선택)는 숫자 하나(`2` → 속한 모든 탭에서 2번째) 또는 탭별 지정(`{ "ministry": 1, "sketch": 2 }` → MINISTRY 1번째, SKETCH 2번째). 여기 안 적은 탭에서는 고정 없이 배열 순서를 따릅니다.
  3. `order: N`은 **그 탭의 N번째 자리**를 뜻하고, `order` 없는 나머지는 배열 순서 그대로 남은 자리를 채웁니다. 고정이 필요 없는 항목에는 `order`를 아예 넣지 않습니다.

  현재 사용처: MINISTRY 1·2·3번(2026 다니엘기도회 · 2025 Save Our Spirits · 2026 THE FLOW), SKETCH 2번(2026 다니엘기도회).
- **featured**: `true`인 항목이 히어로(첫 화면) 배경과 「대표 영상 재생」 버튼이 됩니다. **한 개만** `true`로 두세요.
  (없으면 배열의 첫 번째 항목이 자동으로 쓰입니다.) 자세한 건 아래 「대표 영상(히어로) 바꾸기」 참고.
- 썸네일·재생은 videoId만 있으면 자동입니다. 이미지 파일을 따로 올릴 필요 없습니다.

> ⚠️ JSON은 쉼표 하나만 틀려도 목록 전체가 안 뜹니다.
> 붙여넣은 뒤 <https://jsonlint.com> 에 통째로 넣어 `Valid JSON`이 나오는지 확인하는 습관을 권합니다.

### 대표 영상(히어로) 바꾸기

현재 대표 영상은 **마피아42 × 한양대 (`2KXIKStzhJM`)** 입니다.

1. `data/works.json`에서 지금 `featured: true`인 항목을 `false`로 바꾼다.
2. 새로 대표로 쓸 항목을 `featured: true`로 바꾼다. (**true는 항상 하나만**)
3. 저장 → 커밋 → push. **히어로는 이걸로 끝입니다.**

**단, 공유 썸네일(`assets/og-image.jpg`)은 자동으로 바뀌지 않습니다.** 이 파일은 카톡·메일 링크 미리보기에 쓰이는
별도 이미지라, 대표 영상을 바꿨다면 같이 교체해 주세요. 안 바꾸면 사이트 히어로와 카톡 미리보기가 서로 다른 영상이 됩니다.

가장 간단한 교체 방법 — 새 대표 영상의 썸네일을 받아 1200×630으로 만들면 됩니다.

```bash
curl -o /tmp/thumb.jpg "https://i.ytimg.com/vi/새영상ID/maxresdefault.jpg"
sips -s format jpeg --resampleWidth 1200 /tmp/thumb.jpg --out /tmp/w.jpg
sips -c 630 1200 /tmp/w.jpg --out assets/og-image.jpg
```

> 유튜브 썸네일은 아래쪽에 자막이 박혀 있는 경우가 많습니다. 그런 썸네일이면 위 명령으로 만든 이미지에 자막이
> 그대로 들어가니, 만든 뒤 한 번 열어보고 이상하면 알려주세요. (현재 마피아42 이미지는 자막을 잘라낸 버전입니다.)

### 카테고리 이름 바꾸기 (예: MINISTRY → CHURCH)

`data/works.json` 맨 위 `categories`에서 **한 줄만** 고치면 탭·태그가 전부 따라 바뀝니다.

```json
{ "id": "ministry", "label": "CHURCH", "labelKo": "교회·예배" }
```

`id`(`ministry`)는 각 작업의 `category` 값과 연결돼 있으니 **`id`는 그대로 두고 `label`만** 바꾸세요.
`id`까지 바꾸려면 해당 카테고리 작업들의 `category` 값(그리고 탭별 `order`의 키)도 전부 함께 바꿔야 합니다.

---

## 로컬에서 확인하기

`file://`로 열면 브라우저 보안 정책 때문에 `works.json`을 못 읽습니다. **반드시 서버로 띄우세요.**

```bash
cd framestory-portfolio
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

---

## 파일 구조

```
framestory-portfolio/
├── index.html          # 마크업 + SEO/OG 메타태그
├── styles.css          # 스타일 (맨 위 :root 에 색·간격 토큰)
├── main.js             # 목록 렌더링 / 필터 / 라이트박스
├── data/works.json     # ★ 영상 데이터 — 평소 여기만 수정
├── assets/
│   ├── og-image.jpg        # 카톡·SNS 공유 썸네일 (1200×630) — 현재: 마피아42
│   ├── og-image-lee.jpg    # 이전 버전(이순신 축제) 보관용. 안 쓰임
│   ├── favicon.svg
│   └── apple-touch-icon.png
├── favicon.ico
├── robots.txt
├── sitemap.xml
├── vercel.json         # 배포 설정 (캐시 헤더 등)
├── TITLES-REVIEW.md    # 제목 검증 리포트 — 확인 필요 항목 정리
└── WORKLOG.md          # 작업 기록 — 무엇을 왜 그렇게 했는지, 남은 일
```

## 동작 방식 메모

- **iframe은 카드를 클릭하기 전까지 절대 로드되지 않습니다.** 목록에는 썸네일 이미지만 뜨므로 첫 로딩이 가볍습니다.
- 모달을 닫으면 iframe을 DOM에서 제거합니다 → 재생이 확실히 멈춥니다.
- 썸네일은 `maxresdefault.jpg`를 먼저 시도하고, 없으면 `hqdefault.jpg`로 자동 대체합니다.
  (업로드 직후 영상은 고화질 썸네일 생성이 몇 시간 늦어질 수 있는데, 그동안에도 깨지지 않습니다.)
- 카테고리 필터는 주소에 남습니다: `…/#works?cat=ministry`
  → **교회 쪽에는 이 링크를, 일반 업체에는 `#works?cat=sketch`를 보내면 해당 탭이 열린 채로 뜹니다.**
  (`cat` 값이 없거나 오타면 첫 카테고리인 SKETCH로 자동 폴백)
- **탭은 3개(SKETCH/DOCUMENTARY/MINISTRY)이고 기본은 SKETCH입니다.** 전체 보기 탭은 없습니다 —
  선택된 카테고리만 그리므로 처음 여는 사람이 25장을 한 번에 받지 않습니다.
  기본 탭을 바꾸려면 `works.json`의 `categories` 배열에서 **원하는 카테고리를 맨 앞으로** 옮기세요 (코드 수정 불필요).
- 탭을 누르면 필터 바가 헤더 바로 아래로 스크롤됩니다. 항목이 적은 탭으로 옮겨도 빈 화면이 보이지 않습니다.
- **우측 상단 SHARE 버튼**
  - **휴대폰**: 눌렀을 때 기본 공유 시트가 열립니다. 여기서 카카오톡을 고르면 바로 전송됩니다.
  - **PC**: 링크를 클립보드에 복사하고 "복사했습니다" 안내가 뜹니다. 카톡에 붙여넣기 하면 됩니다.
  - 복사가 막힌 환경에서는 주소를 화면에 띄워 직접 복사할 수 있게 합니다.
  - **항상 정식 주소(`https://framestory-portfolio.vercel.app/`)를 공유합니다.** 지금 보고 있는 주소가
    `localhost` 든 Vercel 미리보기 주소든 상관없이 같은 값이 나가고, 카테고리 해시(`#works?cat=…`)도 붙지 않습니다.
    → 어디서 눌러도 카톡에서 썸네일이 뜨는 주소가 복사됩니다.
- **히어로 배경은 썸네일 위쪽만 씁니다.** 유튜브 썸네일은 아래 3분의 1에 자막이 박혀 있는 경우가 많아,
  위에서부터 1.5배 확대해 아래쪽을 잘라냅니다. 어떤 화면 크기에서도 이미지 위쪽 66.7%까지만 보입니다.
  배율은 `styles.css`의 `--hero-zoom` 한 곳에서 조절합니다 (`.hero-media img`).
  자막 없는 깔끔한 썸네일로 바꿔서 더 넓게 보여주고 싶으면 이 값을 `1.15` 정도로 낮추면 됩니다.
- 카드 전체가 클릭 영역이지만 실제 버튼은 제목 하나뿐입니다 (`.card-trigger`를 카드 전체로 늘려둠).
  스크린리더·키보드 탐색에서 카드당 한 번만 잡히도록 한 구조라, 마크업을 만질 땐 이 점을 유지해 주세요.

> **정식 주소는 `index.html`의 `<link rel="canonical">` 한 곳에서만 관리합니다.**
> 공유 버튼은 이 값을 그대로 읽어 씁니다(`main.js`의 `siteUrl()`). JS에 주소를 따로 적어두지 않았으니,
> 도메인을 바꿀 때 이 태그만 고치면 공유 버튼도 자동으로 따라옵니다.
> `og:url` 과 값이 다르면 개발자 콘솔에 경고가 찍힙니다.

### 카톡 썸네일은 이렇게 동작합니다

공유 버튼은 **링크를 보낼 뿐**이고, 카톡에 보이는 썸네일·제목은 카카오 서버가 그 주소에 직접 접속해
`index.html`의 og 태그를 읽어서 만듭니다. 현재 배포된 주소와 og 태그 주소가 일치하므로 **정상 동작합니다.**

처음 보낼 때 미리보기가 안 뜨거나 옛 이미지가 보이면, 아래 「카톡 링크 미리보기가 안 뜰 때」의
카카오 디버거로 캐시를 한 번 지워주세요.

---

## 배포 (설정 완료)

GitHub 레포와 Vercel 연결이 **이미 끝나 있습니다.** 앞으로는 push만 하면 자동 배포됩니다.

- **레포**: <https://github.com/Framestoryfilm/framestory-portfolio>
- **프로덕션**: <https://framestory-portfolio.vercel.app>

### 평소 배포 흐름

1. 파일을 고치고 저장한다
2. **GitHub Desktop** → 커밋 메시지 입력 → `Commit to main` → `Push origin`
3. Vercel이 자동 감지해 1분 내외로 재배포. 새로고침하면 반영돼 있다

배포 상태는 [vercel.com](https://vercel.com) 대시보드의 프로젝트 → **Deployments** 에서 볼 수 있습니다.
빌드가 없는 정적 사이트라 실패할 일은 거의 없습니다.

> 주소를 바꾸지 않는 한 og 태그·robots·sitemap은 **손댈 필요가 없습니다.**
> 도메인을 새로 붙일 때만 아래 「도메인 연결 절차」의 주소 교체를 하시면 됩니다.

---

## 카톡 링크 미리보기(썸네일)가 안 뜰 때

카카오톡은 한 번 읽은 링크의 미리보기를 **자체 서버에 캐시**합니다.
그래서 배포 후 og 태그를 고쳐도 예전 화면이 계속 뜰 수 있습니다. 캐시를 지워야 합니다.

1. **카카오 디버거 접속** → <https://developers.kakao.com/tool/debugger/sharing>
2. 사이트 주소를 넣고 **디버그** 클릭
3. 결과 화면의 **초기화(캐시 삭제)** 버튼 클릭
4. 다시 **디버그** → 새 이미지·제목이 보이면 완료
5. 카톡에서 링크를 다시 보내 확인 (같은 대화방에 이미 보낸 메시지는 그대로일 수 있으니 새로 전송)

같은 이유로 다른 곳도 캐시를 지울 수 있습니다.

- **페이스북 / 인스타 DM**: <https://developers.facebook.com/tools/debug/> → `Scrape Again`
- **네이버**: <https://searchadvisor.naver.com> → 사이트 등록 후 수집 요청
- **X(트위터)**: 링크를 새로 트윗하면 갱신됩니다

> 그래도 안 뜨면 og 이미지 주소를 브라우저에 직접 붙여넣어 이미지가 열리는지 먼저 확인하세요.
> (`https://<사이트주소>/assets/og-image.jpg`) 이게 안 열리면 캐시 문제가 아니라 경로 문제입니다.

---

## 도메인 연결 절차

현재는 `*.vercel.app` 기본 주소를 씁니다. 도메인을 사면 아래 순서로 붙입니다.

### 1) 도메인 구입

국내 등록대행: [가비아](https://www.gabia.com), [후이즈](https://www.whois.co.kr)
해외: [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/) (원가에 가까움), [Namecheap](https://www.namecheap.com)

**후보 (실제 등록 가능 여부는 확인 필요 — 아래 주소들은 아직 확인하지 않았습니다):**

| 도메인 | 메모 |
|---|---|
| `framestory.kr` | 국내 업체 대상이면 가장 무난. `.kr`은 국내 신뢰도가 높음 — **확인 필요** |
| `framestory.co.kr` | 사업자 느낌. `.kr`이 선점됐을 때의 차선 — **확인 필요** |
| `framestory.film` | 영상 감독 브랜드에 가장 잘 맞는 확장자. 다소 비쌈 — **확인 필요** |
| `framestory.studio` | 스튜디오로 확장할 계획이면 — **확인 필요** |
| `framestoryfilm.com` | 인스타 아이디(`framestory_film`)와 통일감. `.com`이라 안전 — **확인 필요** |

> `framestory.com` 같은 짧은 `.com`은 이미 선점돼 있을 확률이 높습니다.
> 구입 전 등록대행사 검색창에서 실제 가능 여부를 반드시 확인하세요.

### 2) Vercel에 도메인 등록

`Vercel 대시보드 → 해당 프로젝트 → Settings → Domains → Add`
→ 산 도메인(`framestory.kr`)을 입력하고 **Add**.
그러면 Vercel이 **어떤 DNS 레코드를 넣어야 하는지 화면에 직접 알려줍니다.** 그 값을 그대로 쓰는 게 가장 정확합니다.

### 3) 등록대행사에서 DNS 레코드 추가

가비아 기준: `My가비아 → 도메인 → DNS 관리 → DNS 레코드 수정`

일반적으로 아래 두 개를 넣습니다. **실제 값은 Vercel 화면에 뜬 것을 우선하세요.**

| 종류 | 호스트(이름) | 값 | 비고 |
|---|---|---|---|
| `A` | `@` | `216.198.79.1` | 루트 도메인 (`framestory.kr`) |
| `CNAME` | `www` | `cname.vercel-dns.com` | `www.framestory.kr` → 루트로 리다이렉트 |

> Vercel이 A 레코드 IP를 바꾸는 경우가 있습니다. **위 IP를 그대로 믿지 말고 Domains 화면에 표시된 값을 쓰세요.**
> Cloudflare를 DNS로 쓴다면 해당 레코드의 프록시(주황 구름)를 **꺼짐(DNS only)** 으로 두어야 인증서 발급이 됩니다.

### 4) 확인

- DNS 반영에 보통 10분~1시간, 길면 24시간까지 걸립니다.
- Vercel Domains 화면이 **Valid Configuration**으로 바뀌면 완료입니다.
- HTTPS 인증서는 Vercel이 자동 발급합니다. 따로 할 일 없습니다.
### 5) 연결 후 주소 교체 (도메인을 붙일 때만)

도메인이 붙으면 파일 안의 주소를 새 도메인으로 바꿔야 합니다. 아래 **3개 파일**만 고치면 됩니다.

| 파일 | 고칠 곳 |
|---|---|
| `index.html` | `<link rel="canonical">`, `og:url`, `og:image`, `og:image:secure_url`, `twitter:image` |
| `robots.txt` | `Sitemap:` 줄 |
| `sitemap.xml` | `<loc>` |

> **공유 버튼은 따로 고칠 필요가 없습니다.** `canonical` 값을 읽어 쓰도록 되어 있어서 자동으로 새 도메인을 공유합니다.
> (README 맨 위의 프로덕션 URL 표기도 같이 바꿔주면 좋습니다.)

바꾼 뒤 push → 재배포 → 카카오 디버거에서 캐시를 한 번 초기화하세요.
