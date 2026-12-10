# KPPGF Supabase SQL 안내

연맹(`kppgf.org`)과 크로노스(`kronosparkgolf.com`)는 **같은 Supabase 프로젝트**(`pcfthkmrmffhkmfoebep`)를 씁니다.
SQL Editor에서 아래 파일을 필요한 순서대로 한 번씩 실행하면 됩니다(여러 번 실행해도 안전).

| 순서 | 파일 | 내용 |
|---|---|---|
| 1 | `kppgf_members.sql` | 연맹 회원 |
| 2 | `add_kppgf_admin_roles.sql` | 관리자(마스터·직원) 역할 |
| 3 | `add_admin_sms_logs.sql` | 안내 문자 발송 이력 |
| 4 | `add_accounting_ledger_20261210.sql` | 수입·지출 웹 장부(2차 비밀번호) |
| 5 | `add_staff_labor_20261210.sql` | 👷 스태프·노무 (전자근로계약·QR 출퇴근·정산·증빙) — **`add_admin_sms_logs.sql` 먼저** |

---

## 🔐 장부 2차 비밀번호 — 대표자(마스터)만 설정·변경 (2026-12-10 패치)

수입·지출 웹 장부의 **2차 비밀번호 최초 설정·변경**은 이제 **1차 관리자가 대표자(마스터)일 때만** 됩니다.
사무국장·직원(staff) 로그인으로는 설정 화면이 열리지 않고 안내만 보이며, DB 함수도 같은 규칙으로 막습니다.

- 이미 `add_accounting_ledger_20261210.sql` 을 실행한 곳: **`patch_accounting_master_only_20261210.sql`** 을 한 번 실행하면 함수가 교체됩니다(멱등).
- 새로 설치하는 곳: `add_accounting_ledger_20261210.sql` 안에 이미 반영되어 있어 패치 파일은 필요 없습니다.
- 확인: `select pg_get_function_arguments(p.oid) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='accounting_set_passwords';` → `p_admin_token` 이 보이면 정상

### 🔗 열람 전용 주소 `?ledger=1`

회장님·감사님께 **장부만** 보여 드리는 주소입니다(홈페이지·관리자 툴바 숨김 · `noindex, nofollow`).

- `https://kppgf.org/?ledger=1` · `https://kronosparkgolf.com/?ledger=1`
- 1차 관리자 로그인 없이 **장부 2차 비밀번호**로 들어옵니다. 그 비밀번호의 역할(마스터·사무국장·총무·열람전용)만큼만 보입니다.
- 이 주소에서는 **2차 비밀번호 설정·변경 화면을 열지 않습니다** — 미설정이면 '대표자 마스터가 먼저 설정해야 합니다' 안내만 나옵니다.
- 관리자 장부 화면의 **[🔗 열람 전용 링크]** 버튼으로 주소를 복사해 보내면 됩니다.
- 장부 2차 세션은 **sessionStorage** 에만 보관합니다 — 브라우저/탭을 닫으면 자동 잠금되고, 1차 관리자 로그인이 바뀌거나(마스터↔직원) 로그아웃되면 즉시 다시 잠깁니다. 장부 상단 **[🔒 장부 잠금]** 으로 원할 때 바로 잠글 수 있습니다.
- 위 `accounting_login` 패치(`p_admin_token` 선택 인자)가 함께 적용되어야 이 주소가 동작합니다.

---

## 👷 스태프·노무 — `add_staff_labor_20261210.sql`

전국대회·행사의 **1일 일용직 스태프**를 QR로 받는 시스템입니다.
관리자 툴바 **[👷 스태프·노무]** 에서 열고, 같은 파일을 크로노스 사이트에서도 함께 씁니다(`site` 컬럼으로 분리).

### 설치

1. `supabase/add_admin_sms_logs.sql` 이 먼저 설치되어 있어야 합니다(급여명세서 문자 이력 연결).
2. Supabase → SQL Editor → `supabase/add_staff_labor_20261210.sql` 전체를 붙여넣고 RUN (여러 번 실행해도 안전)
3. 관리자 로그인 → **[👷 스태프·노무]** → 새 대회·행사 등록 → **📱 QR 만들기**

### 만드는 것

| 종류 | 이름 | 설명 |
|---|---|---|
| 표 | `staff_events` | 대회·행사 1건 — 사업주/지급처(갑)·대표자·근무기간·기본 직군·근무시간·일당 |
| 표 | `staff_contracts` | 1일 일용직 전자근로계약서 — 손가락 서명(PNG Data URL)·계좌·주민번호(선택)·고용보험 0.9% 동의 |
| 표 | `staff_attendance` | 계약자 1명 × 근무일 1행 — 출근/퇴근 시각, 관리자 보정 사유·보정자 |
| 표 | `staff_pay_sms_logs` | 급여명세서 문자 발송 증빙 — 발송 일시·수신자·전문·방식·역할 |
| 확장 | `admin_sms_logs` | `sms_payload`(수신자별 개인화 문구)·`ref_id`(행사 id) 추가 — 유료 문자 API 일괄 발송 대비 |
| RPC | `staff_event_public` · `staff_contract_submit` · `staff_checkin_scan` · `staff_checkin_status` | QR(익명) 전용 — 해당 event_id 범위만 |
| RPC | `staff_event_list` · `staff_event_upsert` · `staff_event_delete` · `staff_contract_list` · `staff_contract_get` · `staff_attendance_list` · `staff_attendance_adjust` | 관리자 — `p_admin_token` 을 기존 `kppgf_admin_role` / `kronos_admin_role` 로 검증 |
| RPC | `staff_log_pay_sms` · `staff_payroll_sms_log` · `staff_payroll_sms_list` · `staff_evidence_search` | 문자 발송 증빙·일괄 발송 준비·증빙 보관함 검색 |

### 화면·숨은 주소

- 관리자 툴바 **[👷 스태프·노무]** → `📋 행사·QR` / `🕒 출퇴근·명단` / `💰 정산·급여` / `🔍 증빙 보관함`
- `?staff_contract=<행사 id>` — 스태프가 QR을 찍으면 홈페이지 대신 **전자근로계약서 + 손가락 서명** 화면만 열립니다.
- `?staff_checkin=<행사 id>` — 본부석 QR을 찍으면 **출근 / 퇴근 체크** 화면만 열립니다.
- 두 주소 모두 일반 방문객 메뉴·본문에는 노출되지 않습니다.

### 안전장치

- 네 표 모두 **RLS 활성 + `revoke all from anon, authenticated`**, 허용 정책 없음 → `SECURITY DEFINER` RPC로만 접근합니다.
- 공개 QR RPC는 **해당 행사 정보와 본인 계약만** 다룹니다. 다른 스태프의 주민번호·계좌는 돌려주지 않습니다.
- 행사 삭제는 **논리삭제(`status='deleted'`)** 만 — 서명 계약서·출퇴근·문자 발송 기록은 증빙으로 남습니다(노동청 감사 대비).
- 관리자 비밀번호를 새로 만들지 않고 기존 사이트 관리자 역할 함수에 위임합니다.

### 확인 쿼리

```sql
select site, title, host_name, work_start_date, status from public.staff_events order by created_at desc limit 10;
select count(*) as contracts from public.staff_contracts;
select count(*) as attendance from public.staff_attendance;
select count(*) as pay_sms from public.staff_pay_sms_logs;
```
