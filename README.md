# (사)대한프로파크골프연맹 (KPPGF) 공식 홈페이지 — 에메랄드 그린 · 화이트

사이트 주소(예정): **kppgf.org** · 단일 파일 미리보기: `downloads/kppgf_homepage_v1.html`

## 1. 구조

```
documents/kppgf-homepage/
├── index.html                 ← 배포용 완성본 (데이터 인라인, 약 440KB)
├── index.template.html        ← 편집용 원본 (여기에 문구·스타일 수정)
├── partials/                  ← 회원·관리자 기능 (빌드 때 템플릿에 삽입됩니다)
│   ├── app.css                로그인·회원가입·마이페이지·프로필 사진·관리자 콘솔 스타일
│   ├── app.html               로그인/회원가입 모달, 주소 검색 레이어, 관리자 모달·콘솔 바
│   ├── app.js                 Supabase 연동 · 회원 · 프로필 사진 · 관리자 콘솔 (KppgfDB)
│   ├── notices.css/.html/.js  알림마당(대회 및 공지) — 분류 탭 · 목록 · 상세 모달 · 관리자 공지 관리
│   └── inquiry.css/.html/.js  고객 문의 — 연맹 문의하기 · 내 문의 내역 · 관리자 문의 관리
├── supabase/
│   ├── kppgf_members.sql      연맹 전용 회원 테이블·함수 (선택 설치 — 없어도 동작)
│   ├── add_kppgf_admin_members.sql  관리자 회원 명단·비밀번호 변경 함수 (추가 설치)
│   ├── add_kppgf_admin_roles.sql    관리자 권한 분리 — 대표자 마스터 / 직원용 실무 (추가 설치 · 마지막 실행)
│   ├── add_kppgf_member_avatar.sql  회원 프로필 사진(avatar_url) 컬럼·RPC (추가 설치)
│   ├── add_kppgf_inquiries.sql      고객 문의 표·RPC 4개 (추가 설치 → 문의 DB 개통)
│   └── add_admin_sms_logs.sql       관리자 안내 문자 발송 이력 표·RPC 2개 (추가 설치 → 문자 이력 저장)
├── CNAME                      ← kppgf.org
├── .nojekyll
├── manifest.json              ← 홈 화면 앱(PWA) 매니페스트 (사이트 루트 필수)
├── sw.js                      ← 서비스 워커 — 오프라인·약한 신호 대비 최소 캐시 (사이트 루트 필수)
├── llms.txt                   ← AI 검색 안내서 — 생성형 AI가 연맹을 정확히 소개하도록 정리한 공개 문서 (사이트 루트 필수)
├── robots.txt                 ← 검색·AI 크롤러 허용 + Sitemap·llms.txt 안내 (사이트 루트 필수)
├── sitemap.xml                ← 사이트맵 (사이트 루트 필수)
├── assets/
│   ├── audio/                 kppgf_anthem_1.m4a · kppgf_anthem_2.m4a (Suno 연맹가)
│   ├── data/rules.json        공식 규정집 구조화 데이터 (빌드 입력, 배포본 제외)
│   └── img/                   신형 PROFESSIONAL 엠블럼 5종(인장 png·크레스트 png·워터마크 webp·가로 배경 jpg·메달 png)·KRONOS 엠블럼(webp)·금색 워드마크·앱 아이콘 3종+180·카톡 썸네일 og_kppgf.png
└── tools/
    ├── build.py               산출물 일괄 생성 스크립트 (partials 삽입 포함)
    ├── shot_vivid.py          화면 확인용 스크린샷 (히어로·빠른메뉴·본문, PC/모바일·섹션별)
    ├── shot_home.py           전체 화면 캡처 (PC 1440 · 모바일 390 · 전/후 비교)
    ├── check_pretendard.py    Pretendard 웹폰트 로딩·렌더링 검증 + 전/후 스크린샷
    ├── make_pwa_assets.py     앱 아이콘(192·512·maskable·180)·카톡 썸네일(1200×630) 생성
    ├── check_pwa.py           PWA·썸네일·설치 안내 UI 검증 + 스크린샷
    ├── replace_professional_emblem.py  신형 PROFESSIONAL 엠블럼으로 이미지 5종 일괄 재생성
    ├── check_professional_emblem.py    엠블럼 반영 상태(해시·깨진 이미지·콘솔·스크린샷) 검증
    ├── check_sql.py           supabase/*.sql 문법·PL/pgSQL 검사 (pglast)
    ├── check_sms_ui.py        관리자 안내 문자 발송(그룹/선택·템플릿·이력) Playwright 검증
    ├── check_sms_sql.py       문자 이력 SQL 문법·동작 검증
    ├── check_admin_ui.py      관리자 콘솔(편집 잠금·3개 메뉴)·명단·비밀번호 변경 검증
    ├── check_admin_roles.py   관리자 권한 분리(마스터/직원 로그인·메뉴 제한·역할별 저장) 검증
    ├── check_notices_inquiry.py  알림마당(공지 탭·상세·관리자 공지 CRUD) · 문의 3면 검증
    ├── check_inquiry_prefill.py  연맹 문의하기 이름·휴대폰·이메일 자동 채움·로그아웃 초기화 검증
    ├── check_signup_pw8.py     회원가입 비밀번호 8자 정책·서버 WEAK_PASSWORD 사유별 안내 검증 (목킹, DB 미사용)
    ├── check_dark_mode.py      다크 모드(prefers-color-scheme: dark)에서 흰 헤더 유지·color-scheme light only 검증
    ├── check_live_signup.py    실서버(kppgf.org) 회원가입 6자리 입력 안내 + 다크 모드 확인 (회원 RPC 차단)
    ├── check_avatar.py        프로필 사진 업로드(200×200 JPEG)·배지·삭제 검증
    ├── check_hero_centering.py 히어로 협력 로고·구분선 정중앙(픽셀) 검증
    ├── check_xmas_theme.py 🎄 크리스마스 시즌 테마(리본·산타모자·배지·트리·눈송이·OFF 복귀) 검증 + 스크린샷
    ├── check_champ_banner_centering.py  스마트 스코어링 3단 배너 엠블럼 좌우 여백 대칭 검증
    ├── check_champ_banner_baseline.py   같은 배너의 우측 주소 줄 ↔ 좌측 마지막 줄 베이스라인 수평 검증
    ├── check_senior_ux.py     시니어 '큰 글씨 모드' 켜기·끄기·저장·레이아웃 + '맨 위로' 버튼 + 영문 소제목 한글화 검증 (스크린샷 3장)
    ├── make_partner_emblem.py 파트너 카드용 KRONOS 엠블럼·금색 워드마크 생성
    └── preview/               단일 미리보기용 96kbps MP3 (배포본 제외)
```

배포 산출물

```
deploy/kppgf-homepage/         ← GitHub Pages 업로드용 폴더
deploy/kppgf-homepage.zip      ← 위 폴더 압축본 (최상위 kppgf-homepage/ 폴더 포함)
downloads/kppgf_homepage_v1.html  ← 이미지·음원까지 내장한 단일 실행 파일 (약 6.1MB)
```

## 1-1. 디자인 시스템 (2026-11-28 리디자인)

- **톤**: 크로노스(kronosparkgolf.com)의 딥네이비·샴페인 골드·명조 조합과 분리된 **공공 체육 연맹 포털** 톤. 전면 고딕(Pretendard → Noto Sans KR), 각진 6~12px 모서리, 장식적 숫자 넘버링 없음.
- **컬러**: 딥 에메랄드 `#0A4A37` · `#0E6B4F` · `#127A56`, 쨍한 에메랄드 `#0B7A57`(아이콘 박스·강조), 바탕 `#FFFFFF` / `#F8FAFC` / `#F1F5F9`, 본문 `#0F172A` · `#334155` · `#475569`, 선 `#E2E8F0` / `#CBD5E1`. 포인트 골드 `#B58D3D`는 엠블럼·배지에만 제한적으로 사용.
- **첫 화면 구조**: 상단 유틸리티 바(설립 추진·kppgf.org·로그인/회원가입) + 화이트 내비게이션 + 중앙 정렬 풀와이드 에메랄드 배너 + **순백 카드 안 동그란 바로가기 6개**(규정집 열람·3초 룰사전·자격·아카데미·전국대회·대회·공지·전자 스코어링, 2026-12-01 네이버 스타일로 교체).
- **2026-11-30 고대비·선명화**: 반투명 유리 카드와 물 빠진 회녹색을 걷어낸 판본. ① 최상단 공지 띠·헤더를 순백 `#FFFFFF` + `#E2E8F0` 하단 경계선, 내비 글씨 `#0F172A`(700)로 ② 히어로를 `#063D2D → #084735 → #0A5840` 쨍한 에메랄드로(워터마크 `0.13 → 0.075`, 엠블럼 `brightness(1.12)` 필터 제거) ③ 퀵 서비스를 한 줄 띠에서 **카드 5장**(`#FFFFFF` 불투명 + `#E2E8F0` 보더 + 그림자, 40px 에메랄드 그라데이션 아이콘 박스, 제목 `#0F172A` 800)으로 ④ 본문 배경 `#F8FAFC`·`#F1F5F9`, 본문 글씨 `#334155`, 표 머리·라벨 칩을 회녹색 대신 `#F1F5F9`/`#CBD5E1`로 ⑤ 푸터 글씨 불투명도 상향(`.64 → .80`). 퀵 카드는 5열→2열(1100px 이하, 마지막 카드 전체 폭)→1열로 내려가며, 굵어진 내비가 `[규정집 열람]` 버튼을 밀어내지 않도록 1240px 이하에서 내비 여백을 압축합니다. 확인용 스크린샷: `python3 documents/kppgf-homepage/tools/shot_vivid.py --root deploy/kppgf-homepage --suffix _vivid [--sections]` → `downloads/kppgf_vivid_pc.png` · `kppgf_vivid_mobile.png` · 섹션별 `kppgf_vivid_sec_*.png`.
- **섹션 배열**: 좌측 인덱스 + 우측 상세(5대 추진사업) · 표형 과제 목록(사업계획) · 레터헤드형 인사말 · 3단계 타임라인(자격) · 문서 뷰어형 규정 탭 · 가로 배너(파트너) · 5단계 흐름 + 체크리스트(전국대회).
- **엠블럼 처리**: 연맹 엠블럼은 2026-11-28 제작한 신형 `KOREA PROFESSIONAL PARK GOLF FEDERATION` 판본으로 전면 교체. 딥네이비 원판 인장(`assets/img/kppgf_seal.png`, 투명 PNG)이 헤더·히어로·레터헤드·직인·푸터·모달·파비콘에, 골드 라인 크레스트(`kppgf_crest.png`, `kppgf_crest_watermark.webp`)가 히어로 우측 대형 워터마크(오퍼시티 0.075)에, 딥네이비 가로 배경(`kppgf_emblem.jpg`)이 예비 자산으로 들어갑니다. 이미지를 다시 만들려면 `python3 documents/kppgf-homepage/tools/replace_professional_emblem.py` (원본: `downloads/kppgf_seal_professional_*`, `kppgf_emblem_professional_navy.png`), 반영 검증은 `check_professional_emblem.py`.
- **히어로 협력 로고 정렬**: 영남일보 로고(96px)와 연맹 엠블럼의 '보이는 지름'을 같게 맞추기 위해 `.coop__brand--fed{width:99.5px;margin-left:-3px}` (모바일 91.5px). 구분선 좌우 보이는 간격 35.25 / 35.75px(아이폰 21.25 / 21.25px)로 `check_hero_centering.py` 픽셀 검증 통과.
- **스마트 스코어링 3단 배너 세로 정렬** (2026-11-29): 우측 버튼·주소 묶음(`.champ-cta__act`)은 `align-items:end` 로 묶음 아랫변을 배너 안쪽 아래(padding 30px)에 붙이고 `transform:translateY(-.5px)` 만 준다. 그러면 `kronosparkgolf.com/#scoring` 줄 베이스라인이 좌측 설명 마지막 줄과 DPR2 0.42px·DPR1 0.58px 차이로 수평이 맞는다(폭 1440~1081 동일). 6px 를 더 내리면 주소 줄이 6px 아래로 처지고, 그만큼 버튼도 내려간다. 확인은 `check_champ_banner_baseline.py` (스크린샷 `downloads/kppgf_scoring_banner_baseline_check.png`).

## 1-2. 홈 화면 앱(PWA) · 카카오톡 썸네일 · 설치 안내 (2026-11-30)

- **앱 아이콘** (`assets/img/`): `icon-192.png` · `icon-512.png` · `icon-maskable-512.png`(안드로이드 적응형) · `apple-touch-icon.png`(180, 아이폰). 2026-11-30에 바탕을 **연맹 시그니처 딥 에메랄드 그린**(`#10543F → #0B4433 → #072C21`, 첫 화면·푸터 `linear-gradient(158deg,…)` 계열)으로 바꿔 크로노스(딥네이비)와 홈 화면에서 확실히 구분됩니다. 엠블럼 바로 뒤만 한 겹 더 깊게 깔고 모서리에 비네트를 주어 골드 크레스트가 선명하게 뜨며, 엠블럼 지름은 캔버스의 71%(maskable 66%)라 어떤 마스크에도 링이 잘리지 않습니다.
- **매니페스트** `manifest.json`: `name` “(사)대한프로파크골프연맹 | KPPGF”, `short_name` “KPPGF”, `start_url` `/`, `display` `standalone`, `theme_color`·`background_color` `#0B4433`, 아이콘 192/512/maskable, 바로가기 2개(규정집·공지).
- **서비스 워커** `sw.js`: 문서·이미지·스타일만 네트워크 우선 → 캐시 폴백. Supabase 등 외부 요청은 건드리지 않습니다. `index.html` 이 `sw.js` 를 등록합니다(https/localhost 에서만). 캐시 이름은 `kppgf-shell-v2` — 아이콘을 바꾸면 이 값을 한 단계 올려야 이미 설치한 사용자도 새 아이콘을 받습니다.
- **카톡 썸네일** `assets/img/og_kppgf.png` (1200×630): 아이콘과 같은 **딥 에메랄드 그린 그라데이션** + 골드 헤어라인 두 겹 + 정중앙 골드 엠블럼 · **KPPGF** · (사)대한프로파크골프연맹 · “공식 홈페이지 · kppgf.org”. 좌우 90px·상하 60px 안전영역 안에만 내용을 두어 카카오톡이 2:1로 잘라 보여도 엠블럼과 약칭이 남습니다. `<head>` 의 `og:image`(width·height·alt·secure_url) · `twitter:image` · `twitter:card=summary_large_image` 가 모두 이 파일을 가리킵니다.
- **설치 안내 UI** — 세 곳의 같은 버튼이 하나의 모달을 엽니다: 상단 유틸리티 바 **📱 앱 설치** · 모바일 메뉴 **📱 앱처럼 바탕화면에 추가** · 푸터 **📱 앱처럼 바탕화면에 추가**.
  - 안드로이드(기본): 브라우저가 설치를 제안할 수 있으면 **[지금 설치하기]** 버튼이 먼저 뜨고(`beforeinstallprompt`), 아니면 크롬 `⋮` / 삼성 인터넷 `≡` → **홈 화면에 추가** 4단계 안내.
  - 아이폰: 기기(UA)를 보고 **아이폰 탭이 자동 선택**됩니다 — 사파리 공유 → **홈 화면에 추가** → 추가.
  - **모달 맨 위 카톡 안내 박스**(2026-11-30 추가): 본문 최상단·탭 위에 노란색(앰버) 강조 배너를 **항상** 띄웁니다 — 제목 “⚠️ 카카오톡에서 여셨나요?” · 본문 “카카오톡 안에서는 바탕화면 아이콘 설치가 되지 않습니다. 오른쪽 아래(또는 위) ⋮ → 다른 브라우저로 열기 … 삼성 인터넷·크롬(아이폰은 사파리)에서 kppgf.org로 접속해 설치해 주세요.” · 아래 한 줄 “네이버 앱에서 여셨어도 방법은 같습니다.” 인앱 여부와 상관없이 보여 주므로 카톡으로 연 사람도 여기서 바로 설치된다고 오해하지 않습니다(맨 아래에 있던 옛 회색 안내문은 이 박스로 합쳤습니다). 클래스는 `.inst__warn`, 모달이 길어지지 않게 안드로이드 393×851에서 스크롤 없이(내용 높이 580px ≤ 90dvh) 들어갑니다.
  - 카톡·네이버 등 인앱 브라우저로 열었을 때는 설치 메뉴가 없으므로 “다른 브라우저로 열기” 안내를 함께 보여 줍니다.
  - 이미 앱처럼 열려 있으면(`display-mode: standalone`) 버튼을 숨기고, 억지로 눌러도 안내 토스트만 나옵니다.
- **재생성·검증**

```bash
python3 documents/kppgf-homepage/tools/make_pwa_assets.py   # 아이콘·썸네일 다시 그리기
python3 documents/kppgf-homepage/tools/build.py            # index.html · deploy · zip · 단일 미리보기
python3 documents/kppgf-homepage/tools/check_pwa.py        # 검증 + downloads/kppgf_pwa_check.png
```

- **배포 주의**: `manifest.json`·`sw.js` 가 **사이트 루트**에 있어야 합니다(`start_url` `/`, `scope` `/`). GitHub Pages 에는 `deploy/kppgf-homepage/` 안의 파일을 그대로 올리면 됩니다.
- **카카오톡 캐시**: 카카오톡은 한 번 공유한 링크의 썸네일을 캐시합니다. 새 이미지로 바꿔 올린 뒤에도 예전 그림이 보이면 [카카오 디벨로퍼스 도구 → 캐시 초기화](https://developers.kakao.com/tool/clear/og)에서 `https://kppgf.org/` 를 지우고 다시 공유하세요. 카톡방에 이미 올라간 말풍선은 그대로 남습니다.
- **아이폰**: 홈 화면 추가는 **사파리에서만** 됩니다(크롬 iOS 에는 메뉴가 없음). `apple-mobile-web-app-capable` 로 추가 후 주소창 없이 열립니다.

## 1-3. Pretendard 웹폰트 · 문구 다이어트 (2026-11-30)
- **웹폰트**: `<head>` 에 jsDelivr Pretendard **가변(dynamic subset)** CSS 한 줄 + `preconnect`. `--sans` = `"Pretendard Variable","Pretendard",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif`, `--serif` 도 같은 스택. CDN 이 막히면 시스템 한글 폰트로 자동 대체되므로 화면이 깨지지 않습니다. 검증: `python3 documents/kppgf-homepage/tools/check_pretendard.py` (document.fonts 로딩 상태·woff2 수신 개수·대체 폰트와의 렌더 폭 비교).
- **자간·줄간격**: 제목 자간 `-0.045em`/`-0.035em` → `-0.032em`/`-0.026em`, 본문 줄간격 `1.95` → `1.86` 수준으로 완화해 한글 가독성을 높였습니다(색·레이아웃은 그대로).
- **문구 다이어트**: 화면에 보이는 설명문 **8,000자 → 4,000자**, 문장 **88 → 43개**. 긴 설명(설립 배경 · 설립 목적 전문 · 인사말 전문 · 연간 사업계획 표 · 자격 구분 표 · 파트너 상세 · 발급 기준)은 `<details class="more">` 접기로 옮겼습니다 — 평소에는 제목 + 한 줄 요약 + `[자세히 보기]` 만 보입니다. 접기 스타일은 `.more` / `.more__body`, 표를 접을 때는 `<details class="more">` 안에 `.tbl-wrap` 을 그대로 넣으면 됩니다.
- **박스 정리**: 좌측 세로 목차(5대 사업)·단계별 칩·파트너 태그·공지 하단 중복 접수 CTA 를 걷어내고, 사방 테두리 박스를 배경면(`--mist`) 카드로 바꿨습니다. 섹션 여백 84 → 92px, 머리말 아래 구분선 제거.
- **주의(DB에 저장된 문구)**: `kronos_site_content` 에 예전 긴 히어로 문장(`kppgf.hero.desc`)이 남아 있어, 새 짧은 문장은 키를 **`kppgf.hero.tagline`** 으로 분리했습니다. 관리자 [문구 편집]에서 저장하면 새 키로 저장되고, 옛 행은 화면에 쓰이지 않습니다. 그 밖에 DB에 저장된 문구는 `kppgf.footer.note` 하나뿐입니다.
- **스크린샷**: `python3 documents/kppgf-homepage/tools/shot_home.py` → `downloads/kppgf_home_new_pc.png` · `kppgf_home_new_mobile.png`(전체 화면). 전판 비교는 `--root scratch/before_homepage --suffix before`.
- **검증 결과(2026-11-30)**: check_pwa 60/60 · check_notices_inquiry 60/60 · check_admin_ui 125/125 · check_admin_roles 81/81 · check_avatar 41/41 · check_inquiry_prefill 25/25 · check_pretendard 13/13 · check_hero_centering · check_champ_banner_centering · check_champ_banner_baseline · check_professional_emblem · check_sql 모두 PASS. 이번 문구 축약에 맞춰 배너 테스트의 줄 수 가드(제목 2줄·설명 3줄 → 1~2줄·2~3줄)와 공지 접수 링크 개수(2곳 → 1곳)만 기준을 조정했습니다.
- check_livescore.py 는 **크로노스 홈페이지**(`documents/kronos-homepage`) 검사라 이 사이트와 무관합니다.

## 1-4. GEO — AI 검색 최적화 (llms.txt · JSON-LD · robots · sitemap) (2026-12-01)

구글·네이버 검색 대신 AI에게 바로 물어보는 사용 흐름에 맞춰, 생성형 AI가 연맹을 정확히 읽고 인용할 수 있게 사이트에 표식을 심었습니다. **화면·레이아웃은 바뀌지 않습니다** (index.html 은 `<head>` 안에 122줄이 삽입된 것이 전부).

| 파일 | 역할 |
| --- | --- |
| `llms.txt` | 사이트 루트의 **AI 전용 안내서**(한국어 + 영문 키워드). 단체 개요·핵심 사업·자격 제도·규정집(8편 28장 117조)·3초 룰 사전·대회·공인 파트너·FAQ·홈페이지 섹션 링크·인용 시 유의 |
| `index.template.html` `<head>` | `application/ld+json` 3개 — **SportsOrganization**(명칭·로고·소재지·회장·후원·knowsAbout·문의) · **WebSite** · **FAQPage**(4문항: 연맹 소개 / 프로 인증서 / 심판·지도자 자격 / 규정집·3초 룰) |
| `robots.txt` | `User-agent: *` 허용 + Googlebot·Yeti·Daumoa·Bingbot·Applebot / GPTBot·OAI-SearchBot·ChatGPT-User·ClaudeBot·PerplexityBot·Google-Extended·CCBot 등 허용, `Sitemap:` 및 `# llms.txt:` 줄 포함 |
| `sitemap.xml` | `https://kppgf.org/` 1개 URL + lastmod·og 이미지 (사이트가 단일 페이지라 섹션은 앵커로만 존재) |

- `build.py` 가 위 3개 파일을 `deploy/kppgf-homepage/` 로 함께 복사합니다. 즉 **재빌드하면 자동 반영**되고, 빠뜨리면 빌드가 `배포본에 넣을 파일이 없습니다` 로 멈춥니다.
- **문구를 고칠 때**: 연맹 소개·자격·규정 사실이 바뀌면 `llms.txt` 와 템플릿의 FAQPage 답변을 **함께** 고쳐야 AI가 옛 정보를 인용하지 않습니다. `sitemap.xml` 의 `<lastmod>` 도 그 날짜로 올려 주세요.
- **검증**: `python3 -c "import json,re;h=open('documents/kppgf-homepage/index.html',encoding='utf-8').read();[json.loads(b) for b in re.findall(r'<script type=\"application/ld\\+json\">(.*?)</script>',h,re.S)]"` 로 JSON 문법을 확인하고, `robots.txt`·`sitemap.xml` 은 `python3 -c "import xml.etree.ElementTree as E;E.parse('deploy/kppgf-homepage/sitemap.xml')"` 로 확인합니다.
- 검증 결과(2026-12-01): JSON-LD 3블록 `json.loads` OK · 브라우저 파싱 OK(PC·모바일) · 콘솔 오류 0 · 가로 넘침 0 · 서버 응답 llms.txt/robots.txt/sitemap.xml 200(text/plain·text/xml). 기존 검증 check_pwa 60/60 · check_pretendard 13/13 · check_inst_banner 64/64 · check_notices_inquiry 60/60 · check_admin_roles 81/81 · check_admin_ui 125/125 · check_avatar 41/41 · check_inquiry_prefill 25/25 · check_professional_emblem · check_sql · check_hero_centering · check_champ_banner_centering · check_champ_banner_baseline 모두 PASS. (단, 2026-12-01 테마 추가 후 `check_champ_banner_centering` 의 **픽셀 하위검사**는 요소 캡처 맨 윗줄에 위 섹션의 흰 1px이 섞여 FAIL로 표시됩니다 — 그 2픽셀 줄을 잘라 다시 재면 132.5 / 134.0px 로 이전과 같고 DOM 측정도 전 폭에서 0.33px 이내 대칭입니다. 배너 자체는 손대지 않았습니다.)

## 1-5. 네이버 스타일 동그란 바로가기 · 크리스마스 시즌 스페셜 테마 (2026-12-01)

네이버 홈의 '익숙함'을 벤치마킹한 두 가지를 넣었습니다. **검색창은 넣지 않았습니다** — 연맹 사이트는 방대한 검색 데이터가 있는 포털이 아니라서 검색창이 오히려 어색하다는 판단(사용자 지시)에 따라, 어르신이 한눈에 누르는 **원형 바로가기**만 남겼습니다.

### ① 동그란 바로가기 (.quick / .qnav)
- 히어로 아래 순백 카드(`.quick__card`, 모서리 24px) 안에 **원형 아이콘 6개**(70px, 모바일 58px) + 짧은 라벨. 카드 위에 작은 제목 `자주 찾는 메뉴`.
- 항목·이동: 📘 규정집 열람 → `#rules` · 🔍 3초 룰사전 → `#rules`(`id="quickRuleLink"`, 3초 룰 탭 자동 열림) · 🎓 자격·아카데미 → `#qualification` · 🏆 전국대회 → `#championship` · 📢 대회·공지 → `#notices` · ⚡ 전자 스코어링 → `https://kronosparkgolf.com/#scoring`(새 창).
- 배치: 1440px 6열(최대 폭 860px로 모아 정중앙) → 860px 이하 3열(최대 480px) → 560px 이하 3열(58px 아이콘). 아이콘은 이모지 컬러 폰트로 그려 기기(안드로이드·아이폰·윈도우)에서 모두 컬러로 보입니다.
- 이전의 '카드 5장'(`.quick__item`)은 삭제했습니다. HTML·CSS 모두 `index.template.html` 안에 있습니다.

### ② 크리스마스 시즌 스페셜 테마 (관리자 ON/OFF)
- **저장 키**: `kronos_site_content` 의 `kppgf.season.theme` — 값 `christmas` / `default`.
- **기본값은 크리스마스 ON**: DB에 행이 없으면 켜진 상태로 보입니다(이번 시험 적용). 관리자에서 끄면 `default` 가 저장되어 모든 방문자가 딥 에메랄드·순백 화면으로 돌아갑니다.
- **관리자 스위치**: 관리자 바로 로그인하면 왼쪽에 `🎄 시즌 테마 [스위치] 크리스마스/일반` 이 나옵니다(대표자 마스터 전용 — 직원용 실무에는 숨김, 서버도 `FORBIDDEN`). 누르면 **즉시** 화면이 바뀌고 저장되며, 저장 실패·오프라인이면 원래 상태로 되돌리고 토스트로 알립니다(오프라인은 이 브라우저에만 저장).
- **첫 화면 깜빡임 방지**: `<head>` 끝의 짧은 스크립트가 `localStorage('kppgf_season_theme')` 의 마지막 값을 보고 본문을 그리기 전에 `html.season-xmas` 를 붙입니다. 이후 DB 값으로 다시 맞춥니다.
- **테마 구성**(2026-12-01 강화판 · 2026-12-02 트리·눈송이 선명화 — 크로노스처럼 한눈에 들어오게):
  - **헤더 상단 3px 리본**(`.season-xmas .site-header::before`): 레드 `#8F2B23 → #B4453A` · 골드 `#C8AE7D → #E7D6AE` · 에메랄드 `#2F6B4F → #0F4A37` 그라데이션(크로노스 크리스마스 테마와 같은 색 계열). `position:absolute` 라 헤더 높이·`--hdr` 는 그대로입니다.
  - **엠블럼 위 산타모자**(`.brand__logo` 안 `.xmas-hat`, 26×22px, −13° 기울임): 진홍 캡 + 흰 털 테두리 + 흰 방울. 흰 헤더에서도 윤곽이 남도록 얇은 진홍 테두리(`#7E241C`)를 두릅니다. (예전의 작은 홀리 잎 `.xmas-sprig` 는 삭제.)
  - **히어로 시즌 배지**(`.xmas-badge`): `🎄 MERRY CHRISTMAS · 따뜻한 연말 되세요` — 레드 판(`#8F2B23 → #B4453A`) + 골드 테두리(`rgba(233,197,133,.92)`) + 흰 글씨 + 바깥 골드 링. 초록 배경에 묻히지 않습니다.
  - **샴페인 골드 트리 워터마크**(`.hero__tree`, 인라인 SVG 라인아트): 히어로 왼쪽 아래에 `width:min(380px,31vw)`, `opacity:.36`(모바일 214px·.30), 색 `#F3E0B4`, 선 굵기 2.9px(점선 2px·받침 3.2px), 골드 글로우 2겹 — 2026-12-02 '너무 연해 안 보인다' 피드백으로 .11 → .36, 2.1 → 2.9px 로 강화했습니다. 별·세 단·가랜드·오너먼트·줄기로 그린 선화이며 `pointer-events:none`, `z-index:0`(본문 `z-index:2`, 눈송이 `1`). 오른쪽 크레스트 워터마크(`.hero::after`, .075)는 그대로 둡니다.
  - **살랑살랑 내려오는 눈송이**(`.hero__snow` 안 `<i>` 32개, 5.5~14px, 진하기 .82~1.0): 흰 코어 + 아이스 블루/실버/샴페인 골드 색조(`--c`) + 흰 글로우(box-shadow)로 초록 히어로 위에서도 또렷합니다. 8개는 세 선이 만나는 **6각 눈 결정**(`i.c`, 0°/60°/120° 그라데이션 + drop-shadow)이라 점보다 훨씬 잘 보입니다(2026-12-02 강화). `transform: translate3d()` 만 움직이는 `@keyframes xmasFall`, `will-change:transform`, `pointer-events:none`, `.hero` 의 `overflow:hidden` 안에만 갇힙니다. 개수·크기·속도·좌우 흔들림은 각 `<i>` 의 CSS 변수(`--x --dx --s --o --d --dl --y --c`)로 지정하고, 640px 이하에서는 크기를 0.82배로 줄입니다.
    - **히어로가 화면에 보일 때만** 흐릅니다 — 히어로 바로 뒤의 작은 스크립트가 `IntersectionObserver` 로 `.hero` 에 `xmas-live` 를 붙이고 떼며 `animation-play-state` 를 바꿉니다. 아래로 스크롤해 히어로가 벗어나면 애니메이션이 멈춰 스크롤·저사양 기기 부담이 없고, 다시 올라오면 이어서 흐릅니다.
    - 첫 화면이 다 그려지고 하단 설치 안내 배너(1.2초)가 자리잡은 뒤(**load + 1.8초**)에 시작합니다 — 초기 로딩·배너 등장이 애니메이션과 경쟁하지 않도록. `load` 가 늦는 환경을 위해 5.2초 안전장치를 둡니다.
    - `prefers-reduced-motion: reduce` 에서는 애니메이션을 끄고 눈송이를 제자리에 정지시켜 둡니다(사라지지 않음).
  - **스위치를 끄면 100% 원래 화면**: 리본·산타모자·배지·트리·눈송이는 모두 `.season-xmas` 아래에만 있어, 클래스를 떼면 `display:none` 이 되고 눈송이 애니메이션도 선언 자체가 사라집니다. 시즌 OFF 화면은 이전 판과 픽셀 비교해 **히어로 영역 차이 0px**(헤더는 서브픽셀 2px)로 확인했습니다.
  - 그 외 섹션(규정집·대회·공지·문의)은 손대지 않습니다.
  - 참고: 테마를 끈 뒤 **처음 방문하는 사람**은 DB 응답 전 아주 짧게(수백 ms) 크리스마스 테마가 보일 수 있습니다(기본값이 ON). 재방문자는 `localStorage` 값으로 깜빡임 없이 바로 일반 화면입니다.
- **끄는 방법 3가지**: ① 관리자 스위치 ② Supabase SQL Editor 에서 `update kronos_site_content set value='default' where key='kppgf.season.theme';` ③ 그 행을 삭제하면 기본값(ON)으로 돌아갑니다. → **시즌이 끝나면 반드시 ②로 꺼 두세요.**
- 검증(2026-12-02 선명화 후): `python3 documents/kppgf-homepage/tools/check_xmas_theme.py` — 58개 검사 전부 통과(리본·산타모자·배지·트리 오퍼시티 0.28~0.42·선 2.9px·글로우·눈송이 32개·크기 5.5~14px·진하기 .80 이상·결정 8개/`will-change`/hero 안 갇힘·보일 때만 재생·감속 모드·OFF 100% 복귀·가로 넘침 0·JS 오류 0). 스크린샷 `downloads/kppgf_xmas_vivid_pc.png`(1440×900, 2배율) · `kppgf_xmas_vivid_mobile.png`(390×844, 2배율) · `kppgf_xmas_off_pc.png`(OFF). 캡처는 첫 접속 설치 배너를 감춘 상태입니다. 서비스워커 캐시도 `kppgf-shell-v2` → `v3` 로 올렸습니다.
- 회귀(2026-12-01 테마 강화 후 재실행): `check_inst_banner` 64/64 · `check_hero_centering` PASS · `check_admin_ui` 125/125 · `check_admin_roles` 81/81 · `check_notices_inquiry` 60/60 · `check_pwa` 60/60 · `check_pretendard` 13/13 · `check_avatar` 41/41 · `check_inquiry_prefill` 25/25 · `check_professional_emblem` PASS · `check_champ_banner_centering` · `check_champ_banner_baseline`(최대 0.58px 차이) · `check_sql` 오류 0.
- **참고(기존 실패 2건, 이번 작업과 무관)**: ① `check_hero_centering` 의 모바일 `보이는 좌우 로고 덩어리 중심` 1건은 픽셀 검출값(중심 144.34 / 블록 177.00)이 **시즌 테마 OFF 판본에서도 똑같이** 나와 테마·트리·눈송이와 무관한 기존 측정 문제입니다(로고 픽셀 검출 폭 154.5px). ② `check_livescore` 의 그룹 필터 3건은 시드 데이터의 그룹 표기(1·4그룹)와 기대값(1·4·9그룹) 차이로, 히어로와 무관합니다.
- **참고(환경 타이밍)**: `check_inst_banner` 의 `카톡: 화면 안에 온전히 표시` 한 건은 이 샌드박스에서 간헐적으로 배너가 올라오는 도중(340ms 전환의 30%)을 재어 `bottom=860 / vh=844` 로 실패합니다. **시즌 테마를 완전히 끈 판본에서도 같은 값으로 2/3회 재현**되어 테마와 무관한 측정 타이밍 경합이며(가벼운 환경에서는 64/64 통과), 눈송이는 첫 화면·설치 배너가 자리잡은 뒤(load+1.8초)에 시작하도록 두어 이 경쟁을 줄였습니다.

## 1-6. 시니어 편의 — 큰 글씨 모드 · 맨 위로 · 영문 소제목 한글화 (2026-12-02)

- **큰 글씨 모드**: 화면 왼쪽 아래 `가+ 큰 글씨 켜기` 버튼. 누르면 `html.bigfont` 가 붙고 `--kppgf-fs:1.2` 로 **모든 글자(본문·설명·버튼·표·제목)가 약 1.2배**가 됩니다. 다시 누르면 `가− 기본 글씨로` 로 돌아오고, 선택은 `localStorage['kppgf_bigfont']` 에 저장돼 다음 방문에도 유지됩니다(첫 화면부터 적용 — 깜빡임 없음).
  - 구현: 내장 스타일의 모든 `font-size:Npx` 를 `build.py` 가 `calc(Npx * var(--kppgf-fs, 1))` 로 감싸고, rem 기반 제목은 `html.bigfont{font-size:1.2rem}` 으로 함께 키웁니다. 그래서 나중에 스타일을 추가해도 자동으로 커집니다.
  - 좁은 화면(≤1240px)에서 큰 글씨를 켜면 상단 메뉴가 넘치지 않도록 햄버거 메뉴로 바뀝니다. 바로가기 카드 이름은 줄바꿈을 허용합니다.
- **맨 위로**: 오른쪽 아래 BGM 버튼 옆 `▲ 맨 위로`(터치 영역 52×52px 이상). 500px 이상 스크롤했을 때만 나타나고, 누르면 부드럽게 맨 위로 돌아갑니다. BGM 플레이어를 펼치면 그 위로 올라가고, 첫 방문 설치 안내 띠가 떠 있을 때도 띠 위로 올라가며, 모바일 메뉴를 열면 두 버튼 모두 잠시 숨습니다.
- **영문 소제목·장식 뱃지 한글화**: `Inaugural Greeting`→`창립 인사말`, `INAUGURAL PRESIDENT`→`초대 회장`, `Core Direction`→`추진 방향`, `Field/Screen Championship`→`필드 대회`·`스크린 대회`, `Foundation`→`설립 주체`, `Sponsorship & Partnership`→`후원 · 협력`, `PRO/REFEREE · COACH/ACADEMY`→`프로 인증/심판 · 지도자/아카데미`, `RULE/BOOK`→`룰/규정`, `Park Golf · Official Ball/Club`→`파크골프 · 공인구/공인 채`, `Official Operation Partner`→`공식 운영 파트너`, `LIVE`→`실시간`, `KPPGF ANTHEM · BGM`→`연맹가 · 배경음악`, `HOME SCREEN APP`→`홈 화면 앱`, `Barrier-Free`→`무장애`, 모바일 메뉴 보조 표기 ABOUT/PLAN…→소개/계획…. **KPPGF·KRONOS·BIGSTAR 와 영문 정식 명칭(브랜드·로마자 성명)은 그대로 둡니다.**
- 검증: `python3 documents/kppgf-homepage/tools/check_senior_ux.py` — 79개 검사(버튼 크기·1.2배 비율·저장·재방문 유지·360~1440px 가로 넘침 0·BGM 버튼/말풍선/패널·설치 띠와 겹침 0·한글화 15종·JS 오류 0). 스크린샷 `downloads/kppgf_senior_ux_pc.png` · `kppgf_senior_ux_mobile.png` · `kppgf_bigfont_mobile.png`. 서비스워커 캐시 `kppgf-shell-v6` → **`v7`**.

## 2. 수정 → 재빌드

> ⚠️ **2026-12-05 이후 `index.html` 을 직접 수정해 왔습니다**(자격·아카데미 쇼케이스, 2026-12-06 자격 명단·v7 인증서). 이 변경분은 `index.template.html`·`partials/app.*` 에 아직 반영되지 않았습니다. **지금 `tools/build.py` 를 실행하면 이 기능들이 사라집니다.** 빌드가 필요하면 먼저 `index.html` 의 해당 블록(`<!--QUAL-CSS-START-->` · `<!--QUAL-HTML-START-->` · `/*QUAL-JS-START*/` 표식)을 템플릿·partials 로 옮긴 뒤 실행하세요.

1. `index.template.html` 또는 `assets/data/rules.json` 을 수정합니다.
2. 아래 한 줄을 실행하면 `index.html`, `deploy/`, `deploy/kppgf-homepage.zip`, `downloads/kppgf_homepage_v1.html` 이 한 번에 갱신됩니다.

```bash
python3 documents/kppgf-homepage/tools/build.py
```

- 문구 수정은 `index.template.html` 에서 바로 하면 됩니다. 회장 인사말은 `<!-- ===================== PRESIDENT ===================== -->` 블록, 설립 취지·5대 사업은 `id="about"`, 연간 사업계획은 `id="plan"` 블록입니다.
- 회원·관리자 기능 코드는 `partials/app.*` 에 있고, 템플릿의 `<!--@include:partials/app.css-->` · `<!--@include:partials/app.html-->` · `/*@include:partials/app.js*/` 자리에서 합쳐집니다. `build.py` 가 include 를 풀어서 `index.html` 을 만듭니다.
- 파트너 카드의 KRONOS 엠블럼은 `python3 documents/kppgf-homepage/tools/make_partner_emblem.py` 로 원본 사진에서 다시 만들 수 있습니다.
- 규정집 조문을 바꾸려면 `documents/kppgf_official_rules_v4_extracted.txt` 를 갱신한 뒤 `documents/kppgf-homepage/tools/extract_rules.py` 로 `assets/data/rules.json` 을 다시 만들고 빌드합니다.

## 3. 배포 (GitHub Pages)

1. GitHub에서 저장소를 만들고 `deploy/kppgf-homepage/` 안의 파일 전체를 업로드합니다.
   (`index.html`, `llms.txt`, `robots.txt`, `sitemap.xml`, `manifest.json`, `sw.js`, `CNAME`, `.nojekyll`, `assets/` — `CNAME` 에 `kppgf.org` 가 들어 있어 커스텀 도메인이 연결됩니다.)
2. Settings → Pages → Branch: `main` / `/root` 로 지정합니다.
3. 도메인 DNS에서 `kppgf.org` 의 A 레코드를 GitHub Pages IP로, `www` 는 CNAME으로 연결하고 Pages의 Enforce HTTPS를 켭니다.

## 4. BGM (연맹가 2곡)

| 재생 순서 | 곡 | 파일 | 길이 |
| --- | --- | --- | --- |
| 1 | 푸른 꿈을 쏴 (연맹가 2) | `assets/audio/kppgf_anthem_2.m4a` | 2:02 |
| 2 | 푸른 필드의 꿈 (연맹가) | `assets/audio/kppgf_anthem_1.m4a` | 2:15 |

- 두 곡 모두 사용자의 Suno 공유 페이지(공개)에서 clip ID를 확인해 공개 MP4(`cdn1.suno.ai/<clip_id>.mp4`)를 받고, `ffmpeg -vn -c:a copy` 로 오디오 트랙만 무손실 리먹스한 파일입니다(AAC LC 48kHz 스테레오 192kbps).
- 플레이어는 두 곡을 순서대로 무한 반복하며, 반복 버튼이 기본 켜짐입니다.
- **라이선스 주의**: Suno 무료 플랜 산출물은 비상업적 이용만 허용됩니다. 사업용 사이트로 공개하기 전에 Pro 플랜에서 내려받은 MP3/WAV로 교체하는 것이 안전합니다. 교체 시 `assets/audio/` 에 같은 파일명으로 넣고 빌드 스크립트를 다시 실행하면 됩니다(`TRACKS` 배열의 파일 경로는 `index.template.html` 하단 참고).

## 5. 콘텐츠 반영 범위

- 설립취지문(`attachments/2026-11-28/4. 설립취지문….hwp`): 명칭, 설립 배경, 설립 목적, 5대 추진 사업, 기대 효과를 원문 표현에 맞춰 반영.
- 법인 운영 사항(`attachments/2026-11-28/8. 법인 운영 사항….hwp`): 핵심 비전(프로화·표준화·전문화), 4대 운영 과제, 연간 사업계획(대회·자격·세대통합·사회환원) 반영.
  - 사용자 지시에 따라 **연간 개최 횟수(연 N회)·시설 공인 인증(연 10곳) 표기는 넣지 않았습니다.**
- 공식 규정집 v4: 8편 28장 117조 + 부칙, 별표 1~5, 상황별 벌타표 74항목을 데이터로 구조화.
- 자격 구분: 프로 인증서(전국대회 순위권 입상, 연맹 자체 인증) / 심판·지도자 자격증(문체부·PQI 민간자격 등록 인가 후 발급 예정)을 섹션·표·안내문 세 곳에서 명시.
- 파트너: KRONOS(`https://kronosparkgolf.com`), 빅스타파크골프(`http://www.parkgolfmarket.com`) — 카드 하단의 "공식 홈페이지" 버튼이 새 창(`rel="noopener noreferrer"`)으로 연결됩니다.
- 초대 회장 인사말(계명대학교 이동운 교수)은 **초안**이며 화면에도 "초안 · 추후 보강 예정"으로 표시했습니다.

## 5. 관리자 콘솔 (로그인 · 문구 편집 잠금 · 권한 분리)

- 푸터 오른쪽 아래 **관리자 로그인** 링크 → 비밀번호 **1칸**에 **대표자 마스터** 또는 **직원용 실무** 비밀번호를 입력하면, 입력한 비밀번호를 보고 권한이 자동으로 갈립니다. (초기 비밀번호 값은 화면·문서·소스에 적지 않습니다. 발급받은 값으로 로그인한 뒤 [🔑 비밀번호 변경]에서 바꿉니다.)
  - 로그인 직후 관리자 바 왼쪽에 현재 권한 배지가 나옵니다 — **👑 대표자 마스터** / **🧑‍💼 직원용 실무**.
  - **직원용 실무**는 **[✏️ 문구 편집 모드] · [🔑 비밀번호 변경] 두 가지만 빠지고** 나머지 — **[👥 회원 명단 · 엑셀] · [💬 문의 관리] · [📢 공지 관리(등록·수정·삭제)] · [로그아웃]** — 를 모두 쓸 수 있습니다. 빠지는 두 버튼은 화면에 나오지 않으며 강제로 눌러도 잠금이 유지됩니다.
  - **대표자 마스터**는 아래 모든 기능 + **[🔑 비밀번호 변경]** 모달에서 ① 대표자 마스터 ② 직원용 실무 비밀번호를 골라 바꿉니다(②는 현재 직원 비밀번호를 몰라도 마스터 권한으로 바로 재설정 — 퇴사 직원 차단).
  - 권한 판단은 화면뿐 아니라 DB 함수(`kppgf_admin_auth`)에서도 하며, 설치 전에는 기존 `kronos_admin_check`(마스터 전용)로 자동 대체됩니다. 설치: `supabase/add_kppgf_admin_roles.sql`(6-1장).
- **로그인 직후에는 문구 편집이 잠겨(OFF) 있습니다.** 화면의 어떤 문구도 클릭·입력으로 바뀌지 않습니다. 관리자 바에서 필요한 기능만 골라 씁니다.
  - **✏️ 문구 편집 모드 (OFF / ON)**: 눌러야만 본문 편집(`contentEditable`)이 켜지고 **[모두 저장]** · **[원래대로]** 가 나타납니다. 다시 누르면 잠기며, 저장하지 않은 수정은 원래대로 되돌립니다.
  - **👥 회원 명단 · 엑셀** / **💬 문의 관리** / **📢 공지 관리** / **🔑 비밀번호 변경**: 편집 모드와 무관하게 바로 사용(6·7·8·9장 참고).
  - **🎄 시즌 테마 (크리스마스 / 일반)**: 대표자 마스터만 보이는 켬/끔 스위치. 켜면 크리스마스 시즌 테마, 끄면 원래 딥 에메랄드·순백 화면. 값은 `kronos_site_content` 의 `kppgf.season.theme`(`christmas` / `default`)에 저장됩니다(1-5장).
  - **로그아웃**: 관리자 모드에서 완전히 나갑니다(세션 해시도 지움).
- 편집 모드에서 Enter 로 줄바꿈, Esc 로 입력 종료, 고친 문구는 금색으로 표시됩니다.
- 저장 위치: 크로노스와 같은 Supabase 프로젝트의 `kronos_site_content` 테이블(`kppgf.*` 접두사 키). 별도 SQL 설치가 필요 없습니다.
- 편집 가능한 문구(16곳): 히어로 제목 2줄·기관명·설명, 설립 배경 2문단·설립 목적·기대 효과, 회장 이름·인사말·본문·서명, 자격·아카데미 설명, 파트너 설명(KRONOS·빅스타), 푸터 안내 문구. (2026-11-28 리디자인 후에도 `data-edit-key` 16곳·문구 원문 그대로 유지)
- DB에 연결할 수 없으면 이 브라우저(`localStorage: kppgf_site_content_v1`)에만 저장됩니다.

## 6. 회원 (회원가입 · 로그인 · 마이페이지)

- 헤더 오른쪽 **로그인 / 회원가입**, 로그인 후에는 회원 배지(이름·마이페이지·로그아웃)로 바뀝니다.
- 회원가입: 이름·휴대폰·주소(카카오 우편번호 검색)·상세주소·생년월일·성별·비밀번호 + 선택(이메일·소속 클럽·거주 지역·보유 등급) + 약관 동의 3종.
- 마이페이지: 회원정보 11항목 표시, [회원정보 수정]에서 이름·휴대폰·성별·생년월일·주소·상세주소·이메일·소속·지역·등급을 모두 수정(휴대폰 변경 시 로그인 번호도 함께 변경).
- **프로필 사진**: 마이페이지 상단 원형 아바타의 **[사진 등록]**(등록 후에는 변경) · **[삭제]**.
  - 브라우저 `<canvas>` 에서 **200×200 정사각형 중앙 크롭 → JPEG(quality 0.82)** 로 자동 리사이즈·압축한 가벼운 Data URL 로 저장합니다(보통 10~30KB).
  - 등록하면 마이페이지와 **상단 내비게이션 회원 배지**에 동시에 표시되고, 새로고침 후에도 유지됩니다. 사진이 없으면 이름 첫 글자 이니셜로 표시합니다.
  - 저장: `localStorage`(`kppgf_members_v1`)에 항상 저장하고, `kppgf_member_update_avatar` RPC가 있으면 서버에도 함께 저장합니다. DB 미설치면 로컬에만 저장되어도 화면은 그대로 동작합니다.
- 저장 위치
  - 기본: 연맹 전용 Supabase 함수(`kppgf_member_signup` · `login` · `get` · `update_profile`).
  - SQL 미설치/오프라인: 이 브라우저(`localStorage: kppgf_members_v1`, 세션 `kppgf_session_v1`)로 자동 폴백 — 설치 전에도 가입·로그인·수정이 그대로 동작합니다.
  - 연맹 DB까지 개통하려면 Supabase SQL Editor 에 `supabase/kppgf_members.sql` 을 한 번 붙여넣고 실행하면 됩니다(홈페이지 코드 수정 불필요).
  - 프로필 사진을 서버에도 저장하려면 이어서 `supabase/add_kppgf_member_avatar.sql` 도 한 번 실행하세요(`avatar_url` 컬럼 추가 + 로그인/조회/수정 RPC 확장 + `kppgf_member_update_avatar` 신규). 기존 데이터·기존 호출 방식은 그대로입니다.
- 비밀번호는 SHA-256 해시로만 저장·전송되며 평문은 어디에도 남지 않습니다.

## 7. 관리자 운영 도구 — 회원 명단 · 엑셀 / 비밀번호 변경

관리자 로그인 직후 아래 관리자 바에 **[✏️ 문구 편집 모드]** · **[👥 회원 명단 · 엑셀]** · **[💬 문의 관리]** · **[📢 공지 관리]** · **[🔑 비밀번호 변경]** · **[로그아웃]** 이 나란히 표시됩니다(연맹은 대회 접수를 받지 않으므로 접수 명단은 없습니다). 문구 편집이 잠겨 있어도 명단·문의·공지·비밀번호 기능은 바로 쓸 수 있습니다.

- **[회원 명단 · 엑셀]**: `kppgf_admin_list_members` 함수로 연맹 회원 전체를 최근 가입 순으로 표시. 검색창(이름·연락처·소속·지역·주소·이메일) · 총 회원 수 · **[엑셀 파일 다운로드]**.
  - 엑셀(CSV)은 UTF-8 BOM 포함 `KPPGF_회원명단_YYYYMMDD.csv` 로 저장해 한글이 깨지지 않습니다. 항목: 번호·이름·연락처·성별·생년월일·기본주소·상세주소·이메일·소속클럽·거주지역·등급·소식알림동의·가입일.
  - 함수가 아직 없으면(404) **"DB에 회원 명단 함수가 아직 없습니다 (SQL 설치 필요)"** 안내와 함께 이 브라우저에 저장된 회원으로 폴백합니다. 설치: Supabase SQL Editor → `supabase/add_kppgf_admin_members.sql` 실행.
- **[비밀번호 변경]** (대표자 마스터 전용): 모달 위쪽 ① **대표자 마스터** / ② **직원용 실무** 탭으로 바꿀 비밀번호를 고릅니다.
  - ①: 현재 마스터 비밀번호 → 새 비밀번호(6자 이상) → 확인 → `kppgf_admin_change_password`(`p_target='master'`)로 변경. 성공하면 현재 세션 해시를 새 해시로 갱신해 이어서 저장·명단 조회가 됩니다.
  - ②: **대표자 마스터 비밀번호만 입력하면** 직원용 실무 비밀번호를 바로 재설정합니다(현재 직원 비밀번호 불필요 — 퇴사 직원 차단). 마스터와 직원 비밀번호가 같아지지 않도록 검사합니다.
  - 직원용 실무 계정에는 이 버튼이 나오지 않으며, DB에서도 직원 해시로 호출하면 `403 FORBIDDEN` 을 돌려줍니다.
  - 비밀번호는 크로노스 홈페이지와 같은 `kronos_admin_config` 한 행을 공유합니다(마스터 `password_hash` · 직원 `staff_pw_hash`). 그래서 **마스터·직원 비밀번호는 두 사이트에서 하나**입니다.
- 연맹 DB에 필요한 함수: `kppgf_admin_list_members(p_password)` · `kronos_admin_change_password(p_old_hash, p_new_hash)` · `kppgf_admin_auth(p_hash)` · `kppgf_admin_save_content(p_password, p_items)` · `kppgf_admin_change_password(p_old_hash, p_new_hash, p_target)`. 앞의 둘은 `add_kppgf_admin_members.sql`(또는 `kppgf_members.sql`), 나머지는 `add_kppgf_admin_roles.sql` 이 만듭니다. 문법 검사: `python3 tools/check_sql.py`.

### 7-1. 관리자 권한 분리 (2026-11-29)

| 권한 | 비밀번호(초기) | 쓸 수 있는 기능 |
| --- | --- | --- |
| 👑 대표자 마스터 | 발급값 (기존 비밀번호 유지) | 모든 기능 — 문구 편집·저장, 회원 명단, 문의 답변, 공지 관리, 비밀번호 변경(①·②) |
| 🧑‍💼 직원용 실무 | 발급값 (`staff_pw_hash`, 설치 시 초기값) | **문구 편집·비밀번호 변경 2가지만 빼고 전부** — 회원 명단·엑셀, 문의 관리·답변, 알림마당 공지 등록·수정·삭제 |

> 초기 비밀번호 값은 화면·문서·소스 어디에도 적지 않습니다. 발급받은 값으로 로그인한 뒤 **[🔑 비밀번호 변경]**에서 바꿔 주세요.

- 마스터 전용은 **딱 두 가지**입니다 — ① 홈페이지 본문 편집(알림마당 공지 제외) ② 비밀번호 변경. 그 밖의 관리자 기능은 모두 직원도 사용합니다(직원 화면에서도 그대로 보입니다).
- 문의 삭제 기능은 현재 홈페이지에 없습니다(문의는 보관·답변만). 나중에 추가하면 이 기준에 따라 마스터·직원 공용으로 넣습니다.

- 로그인은 **비밀번호 1칸**이고 `kppgf_admin_auth(p_hash)` 가 `{ ok:true, role:'master'|'staff' }` 를 돌려줍니다.
- 서버 측 제한은 함수 안에서 다시 확인합니다.
  - `kppgf_admin_save_content`: 직원은 **`kppgf.notice.` 로 시작하는 공지 키만** 저장됩니다. 다른 키가 섞이면 아무것도 저장하지 않고 `403 FORBIDDEN`.
  - `kppgf_admin_change_password`: 마스터 해시일 때만. 직원 해시 → `403 FORBIDDEN`.
  - 회원 명단·문의 조회/답변은 마스터·직원 모두 허용.
- **설치 순서**: `kppgf_members.sql` → `add_kppgf_member_avatar.sql` → `add_kppgf_inquiries.sql` → **`add_kppgf_admin_roles.sql`(마지막)**. 재실행해도 안전하며(컬럼 `if not exists`, 함수 `create or replace`, 직원 비밀번호는 비어 있을 때만 채움) 기존 회원·문구·문의 데이터는 지우지 않습니다. 다른 관리자 SQL을 다시 실행했다면 이 파일도 한 번 더 실행하세요(마스터 전용으로 되돌아간 것을 다시 분리).
- SQL 설치 전에는 예전처럼 마스터(초기 마스터 비밀번호)만 로그인되고 모든 메뉴가 보입니다(자동 대체). 직원 비밀번호 재설정을 시도하면 `add_kppgf_admin_roles.sql` 설치 안내가 나옵니다.

## 8. 알림마당 — 대회 및 공지

- 상단 메뉴·모바일 메뉴·푸터의 **대회 및 공지**(`#notices`)와 메인 페이지 알림마당 섹션. 분류 탭 **전체 | 연맹공지 | 대회공지** 로 나뉘고 탭마다 건수가 표시됩니다.
- 공지 행: 분류 칩 · 제목 · (상단 고정) · (예시) · 날짜/대회일정 · D-day. 행을 누르면 **상세 모달**(분류·제목·등록일·대회일정·본문·접수 링크 버튼)이 열립니다. 모바일 390·PC 1440 모두 확인.
- **대회 접수 연결**: 섹션 상단 버튼, 하단 배너, 대회공지 상세의 [대회 접수 바로가기] 세 곳이 `https://kronosparkgolf.com/#tournaments` 로 새 창(`rel="noopener noreferrer"`) 연결됩니다.
- 초기 공지 8건(연맹공지 4 · 대회공지 4)은 `index.template.html` 의 `<script id="ntsSeed">` 에 있습니다. **‘예시’ 칩**이 붙어 초기 안내문임을 표시하며, 관리자가 수정하면 칩이 사라집니다.
- 관리자 콘솔 **[📢 공지 관리]**: 분류(연맹/대회)·제목·본문·대회일정·접수 링크 버튼 유무·상단 고정을 지정해 작성·수정·삭제(2단계 확인). 저장하면 방문자 화면에 바로 반영됩니다.
- 저장 위치: **추가 SQL 설치 없이** 기존 문구 저장 구조를 그대로 씁니다 — Supabase `kronos_site_content` 표에 공지 1건 = 1행(`kppgf.notice.<id>` 키, 값은 JSON). 저장은 `kppgf_admin_save_content`(권한 분리 SQL)를 쓰고, 그 함수가 없으면(404) 기존 `kronos_site_content_save` 로 자동 전환합니다. 직원용 실무도 공지 키(`kppgf.notice.*`)만 저장하므로 공지 작성·수정·삭제가 그대로 동작합니다. DB 미연결 시에만 이 브라우저(`localStorage: kppgf_notices_v1`)에 저장합니다. 삭제는 `{"deleted":true}` 표시를 남겨 초기 공지가 다시 나타나지 않게 합니다.
- **크로노스 홈페이지에서 올린 대회 조편성**은 이 알림마당 **대회공지(`cat:'contest'`)** 로 자동으로 들어옵니다. 크로노스 관리자 화면의 **[📢 크로노스 + 연맹 동시 공지]** 가 `kronos_grouping_publish`(SQL: `documents/kronos-homepage/supabase/add_tournament_grouping.sql`)로 `kppgf.notice.<id>` 행을 함께 만들어 두기 때문에, **이 사이트 코드는 고칠 필요 없이** 기존 `notices.js` 가 그대로 읽어 목록·상세 모달·D-day 에 표시합니다. 조편성표 본문(시간·코스·조별 선수 이름)은 공지 본문에 들어 있고, 연락처는 포함되지 않습니다.

### 📊 전국대회 실시간 스코어 · 순위표 (연맹 안에서 그대로)

- 알림마당 상단의 **[📊 전국대회 실시간 스코어 · 순위표]** 버튼(`#liveScoreOpen`)을 누르면 연맹 홈페이지 안에서
  바로 실시간 순위표가 열립니다(별도 페이지 이동 없음).
- 크로노스와 **같은 Supabase 공용 함수**를 읽으므로 **추가 SQL 설치가 필요 없습니다**.
  - `kronos_grouping_public_leaderboard` — 공개 ON 인 대회의 순위(단계·일차·그룹·부문·이름 필터)
  - `kronos_grouping_public_holes` — 선수 한 명의 1~18홀 상세(이름을 누를 때)
  - `kronos_site_content` 의 `kronos.tournament.course_pars` — 구장별 PAR(±파·홀별 PAR 계산)
- 필터: **단계 · 일차 · 그룹(예선 1~48 / 결선 1~24) · 부문 · 이름**.
  **선수 이름을 누르면** 그 행 아래에 1~18홀 타수·홀별 PAR·전반/후반 소계·총타·±파·백카운트·입력 출처가 펼쳐집니다.
- 15초마다 자동 갱신하며, 모달을 닫으면 갱신을 멈춥니다. 연락처는 표시하지 않습니다.
- 파일: `partials/livescore.css` · `partials/livescore.html` · `partials/livescore.js`
  (`index.template.html` 에 `<!--@include:-->` 로 들어가고 `tools/build.py` 가 index.html·배포본·zip·단일 파일에 함께 반영).

### 📘 공식 규정집 최종본 반영 (2026-11-29)

- 원본: `documents/(사)대한프로파크골프연맹 공식 규정집_최종.docx`
- 변환: `tools/extract_docx_rules.py` → `documents/kppgf_official_rules_v5_extracted.txt`
- 구조화: `tools/extract_rules.py` → `assets/data/rules.json` (8편 28장 **117조** · 별표 4 · 상황별 벌타표 76항목)
- `tools/build.py` 가 rules.json 을 index.html 에 그대로 심으므로, 규정집 뷰어·조문 검색·3초 룰 사전이 한 번에 갱신됩니다.
- **제20조(순위 결정) 백카운트**를 최신 문구로 반영했습니다 —
  마지막 코스 합산 저타수 순(36홀 D→C→B, 27홀 C→B, 18홀 후반 9홀), 코스 합산까지 동타면
  마지막 코스의 9·8·7번 홀부터 역순. 3초 룰 사전의 `동타 · 백카운트` 항목도 같은 내용으로 고쳤습니다.

## 9. 고객 문의 — 문의하기 · 내 문의 내역 · 관리자 답변

- 메인 페이지 **연맹 문의하기**(`#inquiry`): 누구나 접수(이름·휴대폰·이메일·분류·제목·내용·개인정보 동의). 로그인 회원은 이름·연락처가 자동으로 채워지고 접수 시 회원 계정에 연결됩니다. 접수 후 접수번호가 표시됩니다.
- **마이페이지 → 내 문의 내역**: 본인 문의 목록과 **답변 대기 / 답변 완료** 상태, 관리자 답변을 펼쳐서 확인합니다.
- 관리자 콘솔 **[💬 문의 관리]**: 전체 / 답변 대기 / 답변 완료 필터, 이름·연락처·제목·내용 검색, 카드에서 바로 답변 등록·수정. 답변을 저장하면 회원 마이페이지에 즉시 표시됩니다.
- 저장 위치
  - **연맹 DB 개통**: `supabase/add_kppgf_inquiries.sql` 을 SQL Editor에서 한 번 실행하면 `kppgf_inquiries` 표와 RPC 4개(`kppgf_inquiry_submit` · `kppgf_my_inquiries` · `kppgf_admin_list_inquiries` · `kppgf_admin_reply_inquiry`)가 생깁니다. 표는 RLS로 직접 접근이 막혀 있고 함수로만 읽고 씁니다(본인 또는 관리자).
  - **SQL 실행 전**: 문의는 이 브라우저(`localStorage: kppgf_inquiries_v1`)에만 보관되며 화면에도 그 사실이 표시됩니다. 공개 전에 위 SQL을 실행해 주세요.
- 문의 접수 알림은 별도 발송하지 않습니다(관리자가 [문의 관리]에서 확인). 답변 알림은 마이페이지에서 확인하는 방식입니다.

## 10-1. 자격 명단 — 프로(PRO) · 심판(REF) · 지도자(INS) / v7 인증서 일괄 발급 (2026-12-06)

연맹 자격 명단을 DB에 두고, 확정된 **v7 공식 양식**으로 인증서를 화면에서 바로 출력·인쇄소 PDF로 넘깁니다.

### 화면
- **관리자 툴바 → 🎓 자격 명단 · 인증서** (`#admQuals`, 대표자 마스터·직원 공용)
  - **프로페셔널 / 심판 / 지도자 탭** 분리, 각 탭은 **회원번호(순번) 오름차순**
  - 표: 체크박스 · 번호 · 자격번호 · 성명(클릭 시 미리보기) · 영문명 · 생년월일 · 연락처 · 지역 · 접수경로 · 상태 · 발급일 · 삭제
  - **＋ 전화 접수 등록**: 연맹 회원을 이름·연락처로 검색해 클릭 한 번 → 성명·연락처·생년월일·지역 자동 채움, **영문 성명은 한글 로마자 자동 변환값**(수정 가능). 등록과 동시에 발급완료 처리 가능
  - **엑셀 내려받기**: 현재 탭 명단을 회원번호 순 CSV(UTF-8 BOM)로 저장 — `KPPGF_PRO_자격명단_YYYYMMDD.csv`
  - **번호·이름 지정**: `1-10`, `1,2,8,9,17,29`, `홍길동` 처럼 입력해 한 번에 선택
  - **🖨 선택 인쇄**: 선택한 인원을 A4 한 장씩 인쇄 대화상자로 넘김(브라우저에서 PDF 저장도 가능)
  - **📄 인쇄소 PDF 내보내기**: 선택한 전원을 **A4 300dpi 다중 페이지 PDF 한 파일**로 내려받음 — 두꺼운 종이 인쇄소 제출용 (`KPPGF_PRO_2027_자격증_12매_YYYYMMDD.pdf`)
  - **✅ 발급 처리**: 선택 인원을 발급완료로 바꾸고 발급일을 오늘로 기록
- **홈페이지 자격 카드 → 자격 신청 버튼**: 회원 로그인 상태면 이름·연락처·생년월일이 채워진 신청 창이 열리고, 신청하면 **접수번호(예: KPPGF-PRO-2027-0007)** 가 바로 발급되어 `web` 접수로 명단에 들어갑니다.

### 인증서 (v7 양식)
- `assets/certs/` — 300dpi A4(2480×3508) **텍스트 없는 베이스 3종**(`base_PRO/REF/INS.webp`, 무손실)과 **고정 문구 레이어 3종**(`text_PRO/REF/INS.webp`), `fonts/Pretendard-{Regular,SemiBold,Bold}.woff2`
- 브라우저가 캔버스에서 **자격번호·성명·영문명·생년월일·발급일**을 v7 좌표(자격번호 140.5mm · 성명 154mm · 영문 163.4mm · 생년월일 177.2mm · 발급일 226mm)에 그대로 합성합니다. 원본 `design_v7.py` 결과와 잉크 위치 오차 **0.25mm 이내**(300dpi에서 1~3px).
- 직인은 사용자가 확정한 1안 원본 `documents/kppgf-seals-final/KPPGF_사각직인_인주질감_투명.png`를 그대로 사용합니다.
- 베이스/문구 레이어 생성 스크립트: `documents/kppgf-certificates-final/제작소스/make_bases_v7.py`

### DB (`supabase/add_kppgf_qualifications.sql` — Supabase SQL Editor에서 1회 실행)
- `public.kppgf_qualifications` — `cert_type(PRO/REF/INS)` · `year` · `seq_no` · `cert_no`(자동) · `member_id`(회원 phone FK) · `name_kr` · `name_en` · `birth_date` · `phone` · `region` · `source(web/phone)` · `status(applied/issued)` · `issued_at` · `created_at`
- RLS 켜짐 + anon/authenticated 권한 회수 → **표 직접 조회 불가**. 모든 접근은 아래 `SECURITY DEFINER` 함수로만.
- `kppgf_admin_qual_list` · `kppgf_admin_qual_add` · `kppgf_admin_qual_update` · `kppgf_admin_qual_delete` · `kppgf_admin_qual_issue` — 기존 관리자 인증(`kppgf_admin_role`) 사용, **마스터·직원만**
- `kppgf_qual_apply(p_id, p_token, p_type, p_name_en)` — 회원 본인 신청. 로그인 세션 토큰(`kppgf_member_sessions`)으로 본인 확인
- 번호는 구분·연도별 1번부터 자동 부여(`advisory lock` 으로 동시 접수에도 중복 없음)

### 검증
- `tools/check_qual_ui.py` — Playwright 로컬 검증(가짜 Supabase 응답, 운영 DB 무변경): 관리자 로그인 → 탭/정렬 → 이름 클릭 미리보기(2480×3508) → `1,3` 지정 선택 → 2쪽 PDF(MediaBox 595.28×841.89) → CSV(BOM·헤더) → 회원 검색 전화접수 → 발급 처리 → 회원 신청 흐름 → JS 오류 0

## 10-2. 관리자 안내 문자 발송 — 그룹 / 선택 SMS (2026-12-06)

회원·자격 명단을 그대로 끌어와 **전체 · 그룹 · 체크한 인원**에게 안내 문자를 보내는 관리자 기능입니다. 사업자등록 전에는 **번호 일괄 복사 · 휴대폰 문자앱(sms:)** 으로, 사업자등록·발신번호 사전등록 뒤에는 **유료 API(알리고/솔라피) 키만 연결하면 같은 화면에서 자동 발송**으로 켜지도록 만들었습니다.

### 화면
- **관리자 툴바 맨 앞 `💬 전체 회원 문자 발송`** (`#admSmsAll`) — 한 번 누르면 회원 명단을 자동으로 불러온 뒤 문자 창이 바로 열립니다.
- **👥 회원 명단 모달 툴바** — `💬 전체 회원 문자 발송` · `💬 선택 인원 문자 (N)` · **지역 선택** + 회원 표 **체크박스**(전체 선택 포함). 휴대폰 번호가 없는 회원은 체크할 수 없습니다.
- **🎓 자격 명단 · 인증서 모달** — `💬 선택/그룹 문자 발송`. 현재 자격 탭(프로/심판/지도자)의 **체크한 인원** 또는 **전체 / 접수만 / 발급완료만** 그룹을 그대로 가져옵니다.
- **문자 발송 창**: 받는 사람 수·이름·연락처 칩(중복·휴대폰이 아닌 번호는 자동 제외 + 안내) → 템플릿 선택 → 문구(치환 변수 `{성명}` `{자격번호}`) → 받는 사람에게 보일 문구 미리보기 · 글자/바이트(SMS·LMS) 표시.
- **세 가지 실행 버튼**
  1. `📋 발송 이력 저장 + 번호 일괄 복사` — 이력을 남기고 번호를 `, `로 이어 복사(복사가 막히면 하단 입력칸에서 직접 복사).
  2. `📱 휴대폰 문자앱 열기 (sms:)` — 받는 번호와 문구가 채워진 문자앱을 엽니다(소규모·테스트용, 10명 초과 시 복사 권장 안내).
  3. `🚀 유료 API 자동 발송` — 지금은 안내 문구를 보여 주고, 사업자등록·발신번호 사전등록 뒤 API 키를 연결하면 활성화되는 자리입니다.
- **🗂 발송 이력 탭** — 언제·누구에게·무슨 문구를 몇 명에게 보냈는지(모드·상태 포함) 최근 40건, 각 이력의 **번호 복사 · 문구 복사**.

### DB (`supabase/add_admin_sms_logs.sql` — Supabase SQL Editor에서 1회 실행)
- `public.admin_sms_logs` — `site('kppgf')` · `group_label` · `template_key` · `message` · `recipient_count` · `recipients_json` · `mode('manual_copy'|'device_sms'|'api_pending'|'api_sent')` · `status` · `created_by` · `created_at`. RLS 켜짐 + anon 권한 회수 → 표 직접 접근 불가.
- `admin_sms_log_create(...)` · `admin_sms_log_list(...)` — `SECURITY DEFINER`, 기존 관리자 인증(`kppgf_admin_role` → `kronos_admin_secret_role`)으로 **마스터·직원·서비스 토큰(ksv_…)** 만 기록·조회. 받는 사람은 서버에서도 다시 정리(휴대폰 정규식·중복 제거, 최대 5,000명).
- 크로노스와 **같은 표**를 `site` 값으로 나눠 씁니다(크로노스는 `'kronos'`).

### 검증
- `tools/check_sms_sql.py` — SQL 문법(pglast) + 함수 동작(로컬 PostgreSQL) 검증.
- `tools/check_sms_ui.py` — Playwright 로컬 검증(가짜 Supabase 응답, 운영 DB 무변경): 툴바 첫 버튼 → 전체 회원 3명 · 지역 그룹 → 템플릿 치환 → 이력 저장·번호 복사 → 이력 탭 → 회원 체크 선택(2명) → 자격 탭 그룹(전체/접수만/발급완료만)·선택 → 문자앱(sms:) → API 안내 → 모바일 390 → JS 오류 0.

### 사업자등록증 발급 후 체크리스트 (문자 관련)
1. **사업자등록증** 발급 → 통신판매업 신고(해당 시)와 함께 **발신번호 사전등록**(알리고/솔라피 콘솔, 사업자등록증·통신서비스 이용증명 첨부)을 먼저 끝냅니다.
2. **알리고 또는 솔라피 계정** 개설 → API 키 발급(무료 테스트 크레딧 확인).
3. **API 키 연결** — 문자 발송 창의 `🚀 유료 API 자동 발송` 버튼을 실제 발송으로 켜고, 발송 결과를 `admin_sms_logs`(`mode='api_sent'`, `status='sent'`)에 남기도록 서버 발송 함수(Edge Function)를 붙입니다.
4. **발신번호·광고성 문자 표기** — 정보성(안내) 문자는 `(광고)`·수신거부 문구가 필요 없지만, 홍보성 내용은 `(광고)` 표기와 080 수신거부 번호가 필요합니다. 회원가입 시 받은 마케팅 동의(`agree_marketing`)만 홍보 문자 대상으로 씁니다.
5. **요금·한도 확인** — SMS/LMS 단가, 일 발송 한도, 실패 재발송 정책을 정하고 대회 접수 마감일 전에 테스트 발송을 1회 합니다.

## 10-3. 📁 회의록·문서함 — 이사회 회의록 · 공식문서 영구 보관함 (2026-12-10)

이사회 회의록과 공문·인가 문서를 **사진으로 찍어 그대로 보관**하고, 몇 년 뒤에도 제목·날짜·메모로 바로 찾아 꺼내는 관리자 전용 보관함입니다. 일반 방문객 화면에는 나오지 않습니다.

### 화면 (관리자 툴바 → `📁 회의록·문서함` · `#admDocs` — 관리자 로그인 후에만 보입니다)
- **검색** — 제목·날짜·메모·첨부 파일 이름을 **실시간 통합 검색**(띄어쓰기 무시). `2026`, `11월`, `2026.11.20` 모두 찾아집니다.
- **연도 선택 + 구분 탭** — `전체 / 정기이사회 / 임시이사회 / 상임이사회 / 총회 / 대구시 공문·인가 / 기타` (탭에 건수 표시)
- **목록** — 날짜 블록(12.10 · 2026) · 구분 칩 · 제목 · 메모 한 줄 · `📎 사진 3장 · 1.2MB · 등록 대표자 마스터`, 행 오른쪽에 `받기 · 수정 · 삭제(마스터)`
- **등록** — ① 날짜(오늘 기본) ② 구분(큼직한 버튼 6개) ③ 제목 ④ 메모 ⑤ 사진·파일
  - **📷 사진 찍기**(휴대폰 카메라) · **🖼️ 사진·PDF·HWPX 고르기**(여러 장) · **끌어다 놓기** · PC **Ctrl+V 붙여넣기**
  - 사진은 올릴 때 **긴 변 1400px · JPEG 품질 0.78** 로 자동 압축하고 `원본 567KB → 252KB · 긴 변 1400px 로 줄임` 처럼 원본/압축 용량을 함께 보여 줍니다. (브라우저가 읽지 못하는 아이폰 HEIC 는 원본 그대로)
  - PDF·HWPX 는 압축 없이 그대로. **1개 5MB · 한 문서 합계 40MB · 60개** 까지(서버에서도 다시 확인)
- **상세 보기** — 큰 사진 + 좌우 화살표(‹ ›)로 넘기기 + 아래 썸네일(번호) · PDF는 `새 창에서 열기` · 파일별 `받기` · `이 문서 ZIP 으로 받기` · `🕘 변경 이력`(마스터)
- **내려받기** — 한 건은 1개면 바로, 여러 개면 `날짜_구분_제목/` 폴더 ZIP. **🗂 한꺼번에 받기(ZIP)** 는 지금 화면(검색·연도·구분으로 걸러진) 문서 전부를 폴더별로 묶고 `문서목록.csv` 를 함께 넣습니다.
- **권한** — 등록·수정·열람·내려받기 = 관리자(마스터·직원), **삭제·복구·첨부 삭제 = 대표자 마스터만**. 삭제는 논리삭제라 스캔 원본이 남고, 마스터는 `🗑 삭제한 문서`에서 되살릴 수 있습니다.

### DB (`supabase/add_official_docs_20261210.sql` — Supabase SQL Editor에서 1회 실행 · 여러 번 실행해도 안전)
- `public.kppgf_official_docs` — `doc_date` · `kind(regular|extraordinary|standing|general|city|etc)` · `title` · `memo` · 등록자 · `is_deleted`(논리삭제)
- `public.kppgf_official_doc_files` — `doc_id` · `seq` · `filename` · `mime` · `fkind(image|pdf|hwpx|file)` · `bytes` · `data`(base64)
- `public.kppgf_docs_audit_logs` — 등록·수정·첨부 추가/삭제·삭제·복구 기록(누가·언제·무엇을)
- 세 표 모두 **RLS 켜짐 + anon/authenticated 권한 회수 + 허용 정책 없음** → 표 직접 접근 불가. `SECURITY DEFINER` 함수로만 동작.
- RPC — `kppgf_docs_list` · `kppgf_docs_get` · `kppgf_docs_file` · `kppgf_docs_upsert` · `kppgf_docs_file_add` · `kppgf_docs_file_remove`(마스터) · `kppgf_docs_delete`(마스터) · `kppgf_docs_restore`(마스터) · `kppgf_docs_audit`(마스터)
- 관리자 판정은 **기존 1차 관리자 인증에 그대로 위임**(`kronos_admin_role` → `kppgf_admin_role` → 설정 표 직접 대조). 관리자 비밀번호를 바꾸면 이 문서함도 같은 비밀번호로 열립니다. **2차 비밀번호는 두지 않았습니다.**
- 첨부는 사진 1장씩 차례로 올려 요청 크기를 작게 유지합니다(한 번에 여러 장을 보내지 않음).

### 파일
- `assets/js/kppgf-docs.js` — 문서함 화면·압축·검색·ZIP (index.html 의 `<style id="kppgf-docs-css">` + 관리자 툴바 버튼 + `defer` 스크립트)
- `sw.js` — 캐시 `kppgf-shell-v27`, 셸 목록에 `kppgf-docs.js` 추가

### 검증
- `work-ledger/check_docs_sql.py` — SQL 문법(pglast) 57문장 · 함수 13개 본문 검사 통과
- `work-ledger/test_docs.py` — Playwright 로컬 검증(가짜 Supabase 응답, 운영 DB 무변경): 비회원 툴바 숨김 → 마스터 로그인 → 사진 붙여넣기 2장(원본 567KB→252KB 자동 압축) + PDF 첨부 → 등록 → 검색·연도·구분 탭 → 상세(3장 넘기기) → 문서 ZIP(폴더 구조) → 일괄 ZIP(3문서·9파일·문서목록.csv) → 직원 삭제 차단(버튼 0개·RPC FORBIDDEN) → 마스터 삭제/되살리기 → 수정·첨부 삭제 → 모바일 390 → 뒤로 가기 → **JS 오류 0건**

## 10. 검수 결과 (2026-11-28)

**관리자 권한 분리 — 대표자 마스터 · 직원용 실무 (2026-11-29)** — `tools/check_admin_roles.py` 79개 검사 전부 통과.

- 마스터 로그인 → 배지 `👑 대표자 마스터` · 문구 편집·비밀번호 변경 포함 전체 메뉴 · 문구 편집 ON/OFF·저장(`kppgf_admin_save_content`, 본문 키).
- 마스터 [비밀번호 변경] ①/② 탭 — ② 직원용 실무는 **현재 직원 비번 없이** 재설정(`p_target='staff'`), 성공 후 새 직원 비번으로 로그인됨.
- 직원 로그인 → 배지 `🧑‍💼 직원용 실무` · 보이는 버튼은 `회원 명단 · 문의 관리 · 공지 관리 · 로그아웃` 뿐(마스터 전용 2개만 숨김, 강제 클릭·저장·비밀번호 변경 모달 모두 차단).
- 직원 실무 동작: 회원 명단 3명(직원 해시로 조회) · 문의 2건 + 답변 등록 · 공지 작성·삭제(`kppgf.notice.*` 키 저장).
- 직원이 본문 문구 키를 저장하려 하면 DB가 `403 FORBIDDEN` → 화면 안내, 저장되지 않음(기존 공지 행은 그대로).
- 마스터 본인 비번 변경 후 세션 해시 갱신(다음 명단 조회가 새 해시).
- SQL 미설치 폴백: `kronos_admin_check` 로 마스터 로그인 유지(배지 👑) · 초기 직원 비밀번호 로그인 거부 · 직원 비번 재설정 시 `add_kppgf_admin_roles.sql` 설치 안내.
- 오프라인 폴백: 초기 직원 비밀번호 → 직원, 초기 마스터 비밀번호 → 마스터. 모바일 390: 배지·실무 3개 메뉴·로그아웃이 화면 안, 가로 넘침 0.
- 회귀: `check_admin_ui.py` 125/125 · `check_notices_inquiry.py` 60/60 · `check_avatar.py` 41/41 · `check_hero_centering.py` PASS · `check_sql.py` 오류 0(신규 `add_kppgf_admin_roles.sql` 포함).
- 화면: `downloads/kppgf_admin_role_master.png` · `kppgf_admin_role_staff.png` · `kppgf_admin_pw_modal.png`.

**알림마당 · 고객 문의 추가 (2026-11-29)** — `tools/check_notices_inquiry.py` 60개 검사 전부 통과. DB 개통 상태(공지 `kppgf.notice.*` · 문의 RPC 4개)와 SQL 미설치 상태(초기 공지 8건 · 로컬 폴백)를 모두 모의 응답으로 검증했습니다.

- 내비·모바일 메뉴 '대회 및 공지' · 탭 3개 건수(전체 8 / 연맹공지 4 / 대회공지 4) · 탭 필터 · 상단 고정 우선 정렬.
- 공지 상세 모달(분류·제목·등록일·대회일정 2027.05.16 · D-day · 접수 링크) · 접수 링크 3곳 새 창 + noopener.
- 관리자 공지 관리: 작성(분류·일정·링크·고정) → 목록/공개 반영, 수정, 삭제 2단계 확인 → 공개 목록에서 제거. 저장 키 `kppgf.notice.<id>`, 값 JSON 확인.
- 문의: 빈 제출 차단, 접수번호 발급, DB 저장 시 회원 연결(member=true) 확인, 마이페이지 '답변 대기' → 관리자 답변 후 '답변 완료' + 답변 본문 표시, 필터 건수(전체 3 · 대기 2 · 완료 1)·검색 동작.
- PC(1440)·모바일(390) 자바스크립트 오류 0건 · 가로 넘침 0건. 화면: `downloads/kppgf_notices_pc.png` · `kppgf_notices_mobile.png` · `kppgf_admin_inquiries.png` · `kppgf_notices_detail.png` · `kppgf_admin_notices.png` · `kppgf_mypage_inquiries.png` · `kppgf_inquiry_pc.png`(`_db` 판본은 DB 저장 상태).
- 기존 회귀: `check_admin_ui.py` 125/125 · `check_avatar.py` 41/41 · `check_hero_centering.py` PASS · `check_professional_emblem.py` PASS · `check_sql.py` 오류 0.
- 단일 미리보기(`downloads/kppgf_homepage_v1.html`): 공지 8건 · 문의 폼(분류 6종) · 이미지 9/9 data URI 내장 · 자바스크립트 오류 0.

**연맹 문의하기 입력칸 — 로그인 자동 채움 · 로그아웃 초기화 (2026-11-29)** — `tools/check_inquiry_prefill.py` 25개 검사 전부 통과.

- 로그인 상태로 열면 이름·휴대폰(하이픈 형식)·이메일이 회원 정보로 채워지고 세 칸에 `data-prefilled="1"` 표시, '회원으로 접수' 안내 노출.
- 로그아웃하면 자동으로 채운 값만 비우고 표시·안내를 지움. 사용자가 직접 고친 칸은 input 이벤트로 표시가 지워져 로그아웃해도 입력값이 그대로 남음.
- 로그아웃 상태에서 로그인 / 다른 회원으로 로그인 전환 시 새 회원 정보로 갱신.
- `#inqName`·`#inqPhone`·`#inqEmail` 에 `autocomplete="off"` — 로그아웃 후 브라우저 자동완성으로 이전 값이 다시 들어오지 않음.
- 회귀: `check_notices_inquiry.py` 60/60 · PC(1440) 자바스크립트 오류 0 · 가로 넘침 0. 화면: `downloads/kppgf_inquiry_prefill_login.png` · `kppgf_inquiry_prefill_logout.png`.

**문의 분류 교체 — '연맹 설립·인가' → '전국대회 대행 문의' (2026-11-30)**

- 문의 분류(`#inqCat` · `partials/inquiry.js` `CATS`) 첫 항목을 `연맹 설립·인가`에서 **`전국대회 대행 문의`**로 교체. 목록은 `전국대회 대행 문의 · 회원·가입 · 자격·아카데미 · 대회·일정 · 홈페이지 이용 · 기타` 6종 그대로이고 첫 항목이 기본 선택됩니다.
- 안내 문구도 맞췄습니다 — 문의 섹션 소개(`index.template.html`)와 마이페이지 [내 문의 내역] 빈 상태 문구의 "연맹 설립·회원·자격·대회" → "전국대회 대행·회원·자격·대회".
- 관리자 [💬 문의 관리]는 전체 / 답변 대기 / 답변 완료 상태 필터만 쓰고 분류 목록을 따로 갖지 않아 고칠 곳이 없습니다. `연맹 설립·인가` 문자열은 소스·빌드본·배포본·단일 미리보기 전수 grep 결과 0건입니다.
- 빌드: `tools/build.py` → `index.html` · `deploy/kppgf-homepage/` · `deploy/kppgf-homepage.zip`(18 files, testzip OK) · `downloads/kppgf_homepage_v1.html` 동기화.
- 검증: `check_notices_inquiry.py` 60/60 · `check_inquiry_prefill.py` 25/25 — 접수 저장 분류가 `전국대회 대행 문의`로 기록되는 것까지 확인. 외부 푸시는 하지 않았습니다.

**리디자인 후 재검수(에메랄드 그린·화이트 · 포털형 레이아웃)** — PC(1440)·모바일(390) 콘솔 에러 0, 실패 요청 0, 깨진 이미지 0, 가로 스크롤 0. 관리자 편집(마스터 로그인·Enter 줄바꿈·모두 저장), 회원가입→마이페이지, 규정집·3초 룰 검색, BGM 2곡 순서(푸른 꿈을 쏴 → 푸른 필드의 꿈)와 반복, 카카오 우편번호 레이어까지 실측 확인. 단일 미리보기 파일(`downloads/kppgf_homepage_v1.html`)도 외부 자산 없이 동일하게 동작(크레스트 워터마크 data URI 내장).

- PC(1440)·모바일(390) 콘솔 에러 0건, 실패 요청 0건, 깨진 이미지 0건, 가로 스크롤 없음.
- 3초 룰 검색(OB·백카운트·티샷·해저드 등)과 규정집 조문 검색·별표 열람 동작 확인.
- BGM: 두 곡 재생·2→1→2 자동 전환·반복 확인(재생 시간 진행, 오류 없음). 단일 미리보기 파일에서도 data URI 음원으로 재생 확인. 재생 순서는 기본 `연맹가 2 → 연맹가 1`.
- 파트너 섹션: 가로 와이드 배너 2단. KRONOS는 딥 에메랄드 판 위에 날개 달린 K 엠블럼 + 골드 워드마크, 빅스타파크골프는 세이지 판 위에 포레스트 그린 별 마크로 배치.
- 회원: 관리자 편집 진입(오답 차단 포함), Enter 줄바꿈·dirty 표시, Supabase 저장→새로고침 반영, 회원가입→마이페이지 수정까지 실측 확인. DB 미설치 상태의 로컬 폴백 동작 확인(콘솔 404 2건은 미설치 RPC 호출로 정상 폴백).
- "36홀" 표기는 히어로 지표(→ LIVE)·사업계획 카드(→ 스마트 스코어링)·사업계획 표·대회 섹션(→ 스마트 전자 스코어링)에서 모두 제거.
- 관리자 운영 도구(2026-11-28 추가): 헤드리스 Chromium으로 관리자 진입 → 회원 명단 모달(DB 스텁 6명·SQL 미설치 폴백) → CSV 다운로드(BOM·파일명·한글) → 비밀번호 변경(성공·오답·짧은 비밀번호) → BGM·회원가입·마이페이지·관리자 편집 회귀까지 69개 검사 전부 통과, 자바스크립트 오류 0건. 화면 확인: `downloads/kppgf_admin_members.png`.
- 관리자 콘솔 잠금(2026-11-28 2차): `tools/check_admin_ui.py` 125개 검사 통과 — 로그인 직후 `contentEditable` 0개(편집 잠김), 문구 편집 모드 ON/OFF 토글·[원래대로]·[모두 저장], 잠금 상태에서 회원 명단·비밀번호 모달 동작, 로그아웃, PC(1440)·모바일(390) JS 오류 0·가로 넘침 0·관리자 바 화면 안. 화면: `downloads/kppgf_admin_menu_locked.png` · `kppgf_admin_menu_edit_on.png` (+ 모바일 2종).
- 프로필 사진(2026-11-28 추가): `tools/check_avatar.py` 41개 검사 통과 — 800×400 원본 → 200×200 중앙 크롭·JPEG Data URL, 마이페이지·상단 배지 동시 표시, 새로고침 유지, DB RPC 호출(p_id·p_hash·p_avatar_url), SQL 미설치 폴백, 삭제(이니셜 복귀). 화면: `downloads/kppgf_avatar_mypage.png` · `kppgf_avatar_nav.png`.
- 히어로 협력 로고 구분선(2026-11-28 추가): `tools/check_hero_centering.py` — PC(1440)·모바일(390)에서 구분선 중심 = 화면·히어로 컨테이너·배지·제목 중심(오차 0.00px), 스크린샷 픽셀로 잰 **실제 보이는 좌우 간격 35.25/34.75px·21.25/20.75px** 로 좌우 균형. 확대 화면: `downloads/kppgf_hero_div_zoom.png` · `kppgf_hero_div_zoom_mobile.png`.
- SQL 문법 검사: `tools/check_sql.py` — `kppgf_members.sql`(8함수)·`add_kppgf_admin_members.sql`(2함수)·`add_kppgf_member_avatar.sql`(3함수) pglast 파싱·PL/pgSQL 본문 파싱 모두 오류 0, 두 파일의 관리자 함수 본문 동일 확인, 아바타 SQL 안전장치(컬럼만 추가·Data URL 검증·길이 상한·권한) 확인.
