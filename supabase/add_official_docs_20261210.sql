-- ============================================================================
--  KPPGF(연맹) — 📁 회의록·문서함 (이사회 회의록·공식문서 영구 보관함)
--  파일: documents/kppgf-homepage/supabase/add_official_docs_20261210.sql
--  Supabase 대시보드 → SQL Editor → New query → 아래 전체를 붙여넣고 RUN
--  프로젝트: https://pcfthkmrmffhkmfoebep.supabase.co
--
--  · 이 파일 하나로 끝납니다. 여러 번 실행해도 안전합니다(데이터는 건드리지 않습니다).
--  · 관리자 화면(관리자 툴바 [📁 회의록·문서함])에서만 쓰는 표·함수입니다.
--    일반 방문객 화면에는 이 기능이 전혀 나오지 않습니다.
--
--  만드는 것
--    1) kppgf_official_docs        — 문서 한 건(날짜·구분·제목·메모) · 논리삭제
--    2) kppgf_official_doc_files   — 첨부 파일(스캔 사진 JPEG · PDF · HWPX) · base64 로 보관
--    3) kppgf_docs_audit_logs      — 등록/수정/첨부/삭제/복구마다 자동 기록
--    + RPC (홈페이지가 부르는 함수)
--        kppgf_docs_list        — 목록(첨부 정보 포함 · 파일 본문은 빼서 가볍게)
--        kppgf_docs_get         — 문서 한 건 + 첨부 목록
--        kppgf_docs_file        — 첨부 한 개의 실제 내용(base64)
--        kppgf_docs_upsert      — 문서 등록·수정
--        kppgf_docs_file_add    — 첨부 한 개 추가(사진 1장씩 차례로 올림)
--        kppgf_docs_file_remove — 첨부 삭제(마스터 전용)
--        kppgf_docs_delete      — 문서 삭제(마스터 전용 · 논리삭제)
--        kppgf_docs_restore     — 삭제한 문서 복구(마스터 전용)
--        kppgf_docs_audit       — 변경 이력(마스터 전용)
--
--  안전장치
--    · 세 표 모두 RLS 활성 + anon/authenticated 권한 회수 → SECURITY DEFINER RPC 로만 접근.
--      허용 정책(policy)은 하나도 만들지 않습니다(직접 select/insert/update/delete 불가).
--    · 열람·등록·수정: 1차 관리자 로그인(대표자 마스터 또는 직원 실무)이 통과된 경우에만.
--      → 기존 kppgf_admin_role(비밀번호 해시 → 'master' | 'staff') 판정을 그대로 씁니다.
--    · 삭제·복구·첨부 삭제: 대표자 마스터 전용(FORBIDDEN).
--    · 삭제는 논리삭제(is_deleted) — 스캔 원본과 이력이 남습니다.
--    · 첨부 1개 최대 5MB · 한 문서 합계 40MB · 문서당 60개까지 (서버에서도 다시 확인)
--
--  실행 후 확인
--    select count(*) from public.kppgf_official_docs;
--    select routine_name from information_schema.routines
--     where routine_schema = 'public' and routine_name like 'kppgf_docs\_%' order by 1;
-- ============================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- 0) 관리자 판정 — 기존 연맹 관리자 인증에 그대로 위임합니다(새 비밀번호를 만들지 않음)
--    staff_admin_role 과 같은 순서: kronos_admin_role → kppgf_admin_role → 설정 표 직접 대조
--    · kronos_admin_role 은 bcrypt 와 예전 SHA-256 을 모두 받고, 마스터·직원을 함께 판정합니다.
--    · 1차 관리자 로그인과 똑같은 기준이라, 관리자 비밀번호를 바꾸면 이 문서함도 함께 바뀝니다.
-- ---------------------------------------------------------------------------
create or replace function public.kppgf_docs_role(p_pw text)
returns text
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_secret text := btrim(coalesce(p_pw, ''));
  v_role   text := null;
  v_master text;
  v_staff  text;
begin
  if v_secret = '' or length(v_secret) > 200 then
    return null;
  end if;

  if to_regprocedure('public.kronos_admin_role(text)') is not null then
    begin
      v_role := public.kronos_admin_role(v_secret);
      if v_role in ('master', 'staff') then
        return v_role;
      end if;
    exception when others then
      null;
    end;
  end if;

  if to_regprocedure('public.kppgf_admin_role(text)') is not null then
    begin
      v_role := public.kppgf_admin_role(v_secret);
      if v_role in ('master', 'staff') then
        return v_role;
      end if;
    exception when others then
      null;
    end;
  end if;

  /* 마지막 안전망 — 설정 표를 직접 대조합니다(bcrypt · 예전 SHA-256 둘 다) */
  begin
    select password_hash, staff_pw_hash into v_master, v_staff
      from public.kronos_admin_config where id = 1;
    if lower(v_secret) = lower(coalesce(v_master, '#')) then
      return 'master';
    end if;
    if coalesce(v_staff, '') <> '' and lower(v_secret) = lower(v_staff) then
      return 'staff';
    end if;
    if coalesce(v_master, '') like '$2%' and crypt(left(v_secret, 72), v_master) = v_master then
      return 'master';
    end if;
    if coalesce(v_staff, '') like '$2%' and crypt(left(v_secret, 72), v_staff) = v_staff then
      return 'staff';
    end if;
  exception when others then
    v_role := null;
  end;

  return null;
end;
$$;

revoke all on function public.kppgf_docs_role(text) from public, anon, authenticated;

create or replace function public.kppgf_docs_role_name(p_role text)
returns text
language sql
immutable
as $$
  select case
    when p_role = 'master' then '대표자 마스터'
    when p_role = 'staff'  then '직원 실무'
    else ''
  end;
$$;

revoke all on function public.kppgf_docs_role_name(text) from public, anon, authenticated;

-- 구분(종류) — 홈페이지와 같은 값만 저장합니다.
--   regular 정기이사회 · extraordinary 임시이사회 · standing 상임이사회
--   general 총회 · city 대구시 공문·인가 · etc 기타 공식문서
create or replace function public.kppgf_docs_kind_ok(p_kind text)
returns boolean
language sql
immutable
as $$
  select coalesce(p_kind, '') in ('regular', 'extraordinary', 'standing', 'general', 'city', 'etc');
$$;

revoke all on function public.kppgf_docs_kind_ok(text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 1) 표
-- ---------------------------------------------------------------------------
create table if not exists public.kppgf_official_docs (
  id               uuid primary key default gen_random_uuid(),
  doc_date         date not null,                       -- 문서 날짜(회의 개최일·공문 발신일)
  kind             text not null,                       -- 구분(regular · extraordinary · …)
  title            text not null,                       -- 제목
  memo             text not null default '',            -- 메모(안건 요약·보관 위치)
  created_by_role  text not null default '',            -- 등록한 관리자 권한
  created_by_name  text not null default '',            -- 등록한 관리자 이름(대표자 마스터 · 직원 실무)
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  is_deleted       boolean not null default false,      -- 논리삭제
  deleted_at       timestamptz,
  deleted_by_role  text,
  deleted_by_name  text
);

create index if not exists kppgf_official_docs_date_idx
  on public.kppgf_official_docs (doc_date desc, created_at desc);

create index if not exists kppgf_official_docs_kind_idx
  on public.kppgf_official_docs (kind);

create index if not exists kppgf_official_docs_live_idx
  on public.kppgf_official_docs (is_deleted, doc_date desc);

create table if not exists public.kppgf_official_doc_files (
  id          uuid primary key default gen_random_uuid(),
  doc_id      uuid not null references public.kppgf_official_docs(id) on delete cascade,
  seq         integer not null default 1,               -- 문서 안에서의 순서(1,2,3…)
  filename    text not null,                            -- 내려받을 때 쓰는 파일 이름
  mime        text not null default 'application/octet-stream',
  fkind       text not null default 'file',             -- image · pdf · hwpx · file
  bytes       integer not null default 0,               -- 실제 파일 크기(압축 후)
  data        text not null,                            -- base64 본문
  created_at  timestamptz not null default now()
);

create index if not exists kppgf_official_doc_files_doc_idx
  on public.kppgf_official_doc_files (doc_id, seq);

create table if not exists public.kppgf_docs_audit_logs (
  id          bigserial primary key,
  doc_id      uuid,
  doc_title   text not null default '',
  action      text not null,                            -- create · update · file_add · file_remove · delete · restore
  detail      jsonb not null default '{}'::jsonb,
  actor_role  text not null default '',
  actor_name  text not null default '',
  created_at  timestamptz not null default now()
);

create index if not exists kppgf_docs_audit_doc_idx
  on public.kppgf_docs_audit_logs (doc_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 2) 직접 접근 차단 — RLS 활성 + 권한 회수 (허용 정책 없음)
-- ---------------------------------------------------------------------------
alter table public.kppgf_official_docs       enable row level security;
alter table public.kppgf_official_doc_files  enable row level security;
alter table public.kppgf_docs_audit_logs     enable row level security;

revoke all on public.kppgf_official_docs      from anon, authenticated;
revoke all on public.kppgf_official_doc_files from anon, authenticated;
revoke all on public.kppgf_docs_audit_logs    from anon, authenticated;
revoke all on public.kppgf_official_docs      from public;
revoke all on public.kppgf_official_doc_files from public;
revoke all on public.kppgf_docs_audit_logs    from public;

-- ---------------------------------------------------------------------------
-- 3) 내부 도우미 — 변경 이력 남기기
-- ---------------------------------------------------------------------------
create or replace function public.kppgf_docs_log(
  p_doc_id uuid, p_title text, p_action text, p_detail jsonb, p_role text
) returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  insert into public.kppgf_docs_audit_logs (doc_id, doc_title, action, detail, actor_role, actor_name)
  values (coalesce(p_doc_id, null), coalesce(p_title, ''), coalesce(p_action, ''),
          coalesce(p_detail, '{}'::jsonb), coalesce(p_role, ''),
          public.kppgf_docs_role_name(coalesce(p_role, '')));
$$;

revoke all on function public.kppgf_docs_log(uuid, text, text, jsonb, text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4) 목록 — 파일 본문(data)은 빼고 정보만 (목록이 가볍게 유지됩니다)
-- ---------------------------------------------------------------------------
create or replace function public.kppgf_docs_list(
  p_pw text,
  p_include_deleted boolean default false
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role   text := public.kppgf_docs_role(p_pw);
  v_docs   jsonb;
  v_years  jsonb;
  v_counts jsonb;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'status', 401, 'error', 'DENIED',
      'message', '관리자 로그인이 필요합니다 — 관리자로 로그인한 뒤 열어 주세요.');
  end if;

  select coalesce(jsonb_agg(x order by (x->>'doc_date') desc, (x->>'created_at') desc), '[]'::jsonb)
    into v_docs
    from (
      select jsonb_build_object(
        'id', d.id,
        'doc_date', to_char(d.doc_date, 'YYYY-MM-DD'),
        'kind', d.kind,
        'title', d.title,
        'memo', d.memo,
        'file_count', coalesce(fs.n, 0),
        'total_bytes', coalesce(fs.total, 0),
        'created_by_role', d.created_by_role,
        'created_by_name', d.created_by_name,
        'created_at', d.created_at,
        'updated_at', d.updated_at,
        'is_deleted', d.is_deleted,
        'deleted_at', d.deleted_at,
        'files', coalesce(fs.files, '[]'::jsonb)
      ) as x
      from public.kppgf_official_docs d
      left join lateral (
        select count(*)::int as n,
               coalesce(sum(f.bytes), 0)::bigint as total,
               jsonb_agg(jsonb_build_object(
                 'id', f.id, 'seq', f.seq, 'filename', f.filename,
                 'mime', f.mime, 'bytes', f.bytes, 'fkind', f.fkind
               ) order by f.seq, f.created_at) as files
          from public.kppgf_official_doc_files f
         where f.doc_id = d.id
      ) fs on true
      where (coalesce(p_include_deleted, false) or d.is_deleted = false)
    ) s;

  select coalesce(jsonb_agg(y order by y desc), '[]'::jsonb)
    into v_years
    from (select distinct extract(year from d.doc_date)::int as y
            from public.kppgf_official_docs d
           where d.is_deleted = false) t;

  select coalesce(jsonb_object_agg(k, c), '{}'::jsonb)
    into v_counts
    from (select d.kind as k, count(*)::int as c
            from public.kppgf_official_docs d
           where d.is_deleted = false
           group by d.kind) t;

  return jsonb_build_object(
    'ok', true, 'role', v_role, 'role_name', public.kppgf_docs_role_name(v_role),
    'docs', v_docs, 'years', v_years, 'counts', v_counts,
    'limits', jsonb_build_object('file_bytes', 5242880, 'doc_bytes', 41943040, 'files_per_doc', 60)
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 5) 문서 한 건 + 첨부 목록
-- ---------------------------------------------------------------------------
create or replace function public.kppgf_docs_get(p_pw text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role text := public.kppgf_docs_role(p_pw);
  v_doc  public.kppgf_official_docs;
  v_files jsonb;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'status', 401, 'error', 'DENIED',
      'message', '관리자 로그인이 필요합니다.');
  end if;

  select * into v_doc from public.kppgf_official_docs where id = p_id;
  if not found then
    return jsonb_build_object('ok', false, 'status', 404, 'error', 'NOT_FOUND',
      'message', '그 문서를 찾을 수 없습니다 — 이미 삭제되었을 수 있습니다.');
  end if;
  if v_doc.is_deleted and v_role <> 'master' then
    return jsonb_build_object('ok', false, 'status', 403, 'error', 'DELETED',
      'message', '삭제된 문서입니다 — 대표자 마스터만 볼 수 있습니다.');
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', f.id, 'seq', f.seq, 'filename', f.filename,
           'mime', f.mime, 'bytes', f.bytes, 'fkind', f.fkind
         ) order by f.seq, f.created_at), '[]'::jsonb)
    into v_files
    from public.kppgf_official_doc_files f
   where f.doc_id = v_doc.id;

  return jsonb_build_object(
    'ok', true, 'role', v_role, 'role_name', public.kppgf_docs_role_name(v_role),
    'doc', jsonb_build_object(
      'id', v_doc.id, 'doc_date', to_char(v_doc.doc_date, 'YYYY-MM-DD'), 'kind', v_doc.kind,
      'title', v_doc.title, 'memo', v_doc.memo,
      'created_by_role', v_doc.created_by_role, 'created_by_name', v_doc.created_by_name,
      'created_at', v_doc.created_at, 'updated_at', v_doc.updated_at,
      'is_deleted', v_doc.is_deleted
    ),
    'files', v_files
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 6) 첨부 한 개의 실제 내용 (보기·내려받기)
-- ---------------------------------------------------------------------------
create or replace function public.kppgf_docs_file(p_pw text, p_file_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
set statement_timeout = '45s'
as $$
declare
  v_role text := public.kppgf_docs_role(p_pw);
  v_f    public.kppgf_official_doc_files;
  v_doc  public.kppgf_official_docs;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'status', 401, 'error', 'DENIED',
      'message', '관리자 로그인이 필요합니다.');
  end if;

  select * into v_f from public.kppgf_official_doc_files where id = p_file_id;
  if not found then
    return jsonb_build_object('ok', false, 'status', 404, 'error', 'NOT_FOUND',
      'message', '첨부 파일을 찾을 수 없습니다.');
  end if;

  select * into v_doc from public.kppgf_official_docs where id = v_f.doc_id;
  if not found then
    return jsonb_build_object('ok', false, 'status', 404, 'error', 'NOT_FOUND',
      'message', '첨부 파일을 찾을 수 없습니다.');
  end if;
  if v_doc.is_deleted and v_role <> 'master' then
    return jsonb_build_object('ok', false, 'status', 403, 'error', 'DELETED',
      'message', '삭제된 문서의 첨부입니다 — 대표자 마스터만 볼 수 있습니다.');
  end if;

  return jsonb_build_object(
    'ok', true, 'role', v_role,
    'id', v_f.id, 'doc_id', v_f.doc_id, 'doc_title', v_doc.title,
    'doc_date', to_char(v_doc.doc_date, 'YYYY-MM-DD'),
    'seq', v_f.seq, 'filename', v_f.filename, 'mime', v_f.mime,
    'fkind', v_f.fkind, 'bytes', v_f.bytes, 'data', v_f.data
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 7) 문서 등록 · 수정 (마스터 · 직원 모두)
-- ---------------------------------------------------------------------------
create or replace function public.kppgf_docs_upsert(
  p_pw text,
  p_id uuid default null,
  p_doc_date date default null,
  p_kind text default null,
  p_title text default null,
  p_memo text default null
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role  text := public.kppgf_docs_role(p_pw);
  v_title text := left(btrim(coalesce(p_title, '')), 200);
  v_kind  text := btrim(coalesce(p_kind, ''));
  v_memo  text := left(btrim(coalesce(p_memo, '')), 2000);
  v_id    uuid;
  v_old   public.kppgf_official_docs;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'status', 401, 'error', 'DENIED',
      'message', '관리자 로그인이 필요합니다 — 관리자로 로그인한 뒤 다시 시도해 주세요.');
  end if;

  if p_doc_date is null then
    return jsonb_build_object('ok', false, 'status', 400, 'error', 'BAD_DATE',
      'message', '문서 날짜를 골라 주세요.');
  end if;
  if not public.kppgf_docs_kind_ok(v_kind) then
    return jsonb_build_object('ok', false, 'status', 400, 'error', 'BAD_KIND',
      'message', '구분을 골라 주세요.');
  end if;
  if v_title = '' then
    return jsonb_build_object('ok', false, 'status', 400, 'error', 'BAD_TITLE',
      'message', '제목을 적어 주세요.');
  end if;

  if p_id is null then
    insert into public.kppgf_official_docs (doc_date, kind, title, memo, created_by_role, created_by_name)
    values (p_doc_date, v_kind, v_title, v_memo, v_role, public.kppgf_docs_role_name(v_role))
    returning id into v_id;

    perform public.kppgf_docs_log(v_id, v_title, 'create',
      jsonb_build_object('kind', v_kind, 'doc_date', p_doc_date, 'title', v_title), v_role);

    return jsonb_build_object('ok', true, 'role', v_role, 'id', v_id, 'action', 'INSERT',
      'message', '문서를 등록했습니다 — 첨부 사진을 올려 주세요.');
  end if;

  select * into v_old from public.kppgf_official_docs where id = p_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'status', 404, 'error', 'NOT_FOUND',
      'message', '그 문서를 찾을 수 없습니다 — 이미 삭제되었을 수 있습니다.');
  end if;
  if v_old.is_deleted then
    return jsonb_build_object('ok', false, 'status', 409, 'error', 'DELETED',
      'message', '삭제된 문서입니다 — 대표자 마스터가 먼저 복구해야 수정할 수 있습니다.');
  end if;

  update public.kppgf_official_docs
     set doc_date = p_doc_date,
         kind = v_kind,
         title = v_title,
         memo = v_memo,
         updated_at = now()
   where id = p_id
   returning id into v_id;

  perform public.kppgf_docs_log(v_id, v_title, 'update',
    jsonb_build_object(
      'before', jsonb_build_object('doc_date', to_char(v_old.doc_date, 'YYYY-MM-DD'), 'kind', v_old.kind,
                                   'title', v_old.title, 'memo', v_old.memo),
      'after',  jsonb_build_object('doc_date', p_doc_date, 'kind', v_kind,
                                   'title', v_title, 'memo', v_memo)
    ), v_role);

  return jsonb_build_object('ok', true, 'role', v_role, 'id', v_id, 'action', 'UPDATE',
    'message', '문서 정보를 저장했습니다.');
end;
$$;

-- ---------------------------------------------------------------------------
-- 8) 첨부 한 개 추가 — 사진은 1장씩 차례로 올려 큰 요청을 피합니다
-- ---------------------------------------------------------------------------
create or replace function public.kppgf_docs_file_add(
  p_pw text,
  p_doc_id uuid,
  p_filename text,
  p_mime text,
  p_fkind text,
  p_bytes integer,
  p_data text
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
set statement_timeout = '45s'
as $$
declare
  v_role    text := public.kppgf_docs_role(p_pw);
  v_doc     public.kppgf_official_docs;
  v_name    text := left(btrim(coalesce(p_filename, '')), 180);
  v_mime    text := left(coalesce(nullif(btrim(coalesce(p_mime, '')), ''), 'application/octet-stream'), 120);
  v_fkind   text := case when coalesce(p_fkind, '') in ('image', 'pdf', 'hwpx', 'file')
                         then p_fkind else 'file' end;
  v_bytes   integer := coalesce(p_bytes, 0);
  v_data    text;
  v_seq     integer;
  v_count   integer;
  v_total   bigint;
  v_id      uuid;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'status', 401, 'error', 'DENIED',
      'message', '관리자 로그인이 필요합니다.');
  end if;

  select * into v_doc from public.kppgf_official_docs where id = p_doc_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'status', 404, 'error', 'NOT_FOUND',
      'message', '문서를 찾을 수 없습니다 — 목록을 새로 고친 뒤 다시 시도해 주세요.');
  end if;
  if v_doc.is_deleted then
    return jsonb_build_object('ok', false, 'status', 409, 'error', 'DELETED',
      'message', '삭제된 문서에는 첨부를 올릴 수 없습니다.');
  end if;

  v_data := regexp_replace(coalesce(p_data, ''), '^data:[^,]*,', '');
  v_data := replace(replace(v_data, chr(10), ''), chr(13), '');

  if v_bytes <= 0 or v_data = '' then
    return jsonb_build_object('ok', false, 'status', 400, 'error', 'EMPTY_FILE',
      'message', '빈 파일은 올릴 수 없습니다.');
  end if;
  if v_bytes > 5242880 or length(v_data) > 7000000 then
    return jsonb_build_object('ok', false, 'status', 413, 'error', 'TOO_BIG',
      'message', '한 파일은 5MB 까지 올릴 수 있습니다 — 더 큰 파일은 나눠 주세요.');
  end if;

  if v_name = '' then
    v_name := '첨부파일';
  end if;

  select coalesce(max(f.seq), 0) + 1, count(*)::int, coalesce(sum(f.bytes), 0)::bigint
    into v_seq, v_count, v_total
    from public.kppgf_official_doc_files f
   where f.doc_id = p_doc_id;

  if v_count >= 60 then
    return jsonb_build_object('ok', false, 'status', 409, 'error', 'TOO_MANY',
      'message', '한 문서의 첨부는 60개까지입니다 — 문서를 나눠 등록해 주세요.');
  end if;
  if v_total + v_bytes > 41943040 then
    return jsonb_build_object('ok', false, 'status', 413, 'error', 'DOC_FULL',
      'message', '한 문서의 첨부는 모두 합쳐 40MB 까지입니다 — 문서를 나눠 등록해 주세요.');
  end if;

  insert into public.kppgf_official_doc_files (doc_id, seq, filename, mime, fkind, bytes, data)
  values (p_doc_id, v_seq, v_name, v_mime, v_fkind, v_bytes, v_data)
  returning id into v_id;

  update public.kppgf_official_docs set updated_at = now() where id = p_doc_id;

  perform public.kppgf_docs_log(p_doc_id, v_doc.title, 'file_add',
    jsonb_build_object('filename', v_name, 'bytes', v_bytes, 'seq', v_seq, 'fkind', v_fkind), v_role);

  return jsonb_build_object('ok', true, 'role', v_role, 'id', v_id, 'seq', v_seq,
    'file_count', v_count + 1, 'total_bytes', v_total + v_bytes);
end;
$$;

-- ---------------------------------------------------------------------------
-- 9) 첨부 삭제 (대표자 마스터 전용)
-- ---------------------------------------------------------------------------
create or replace function public.kppgf_docs_file_remove(p_pw text, p_file_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role text := public.kppgf_docs_role(p_pw);
  v_f    public.kppgf_official_doc_files;
  v_doc  public.kppgf_official_docs;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'status', 401, 'error', 'DENIED',
      'message', '관리자 로그인이 필요합니다.');
  end if;
  if v_role <> 'master' then
    return jsonb_build_object('ok', false, 'status', 403, 'error', 'FORBIDDEN',
      'message', '첨부 삭제는 대표자 마스터만 할 수 있습니다.');
  end if;

  select * into v_f from public.kppgf_official_doc_files where id = p_file_id;
  if not found then
    return jsonb_build_object('ok', false, 'status', 404, 'error', 'NOT_FOUND',
      'message', '첨부 파일을 찾을 수 없습니다.');
  end if;

  select * into v_doc from public.kppgf_official_docs where id = v_f.doc_id;

  delete from public.kppgf_official_doc_files where id = p_file_id;
  update public.kppgf_official_docs set updated_at = now() where id = v_f.doc_id;

  perform public.kppgf_docs_log(v_f.doc_id, coalesce(v_doc.title, ''), 'file_remove',
    jsonb_build_object('filename', v_f.filename, 'bytes', v_f.bytes, 'seq', v_f.seq), v_role);

  return jsonb_build_object('ok', true, 'role', v_role,
    'message', '첨부 파일을 지웠습니다.');
end;
$$;

-- ---------------------------------------------------------------------------
-- 10) 문서 삭제 · 복구 (대표자 마스터 전용 · 논리삭제)
-- ---------------------------------------------------------------------------
create or replace function public.kppgf_docs_delete(p_pw text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role  text := public.kppgf_docs_role(p_pw);
  v_doc   public.kppgf_official_docs;
  v_count integer;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'status', 401, 'error', 'DENIED',
      'message', '관리자 로그인이 필요합니다.');
  end if;
  if v_role <> 'master' then
    return jsonb_build_object('ok', false, 'status', 403, 'error', 'FORBIDDEN',
      'message', '문서 삭제는 대표자 마스터만 할 수 있습니다 — 직원용 실무는 등록·수정·열람까지입니다.');
  end if;

  select * into v_doc from public.kppgf_official_docs where id = p_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'status', 404, 'error', 'NOT_FOUND',
      'message', '그 문서를 찾을 수 없습니다 — 이미 삭제되었을 수 있습니다.');
  end if;
  if v_doc.is_deleted then
    return jsonb_build_object('ok', false, 'status', 409, 'error', 'ALREADY',
      'message', '이미 삭제된 문서입니다.');
  end if;

  select count(*)::int into v_count from public.kppgf_official_doc_files where doc_id = p_id;

  update public.kppgf_official_docs
     set is_deleted = true, deleted_at = now(),
         deleted_by_role = v_role, deleted_by_name = public.kppgf_docs_role_name(v_role),
         updated_at = now()
   where id = p_id;

  perform public.kppgf_docs_log(p_id, v_doc.title, 'delete',
    jsonb_build_object('doc_date', to_char(v_doc.doc_date, 'YYYY-MM-DD'), 'kind', v_doc.kind,
                       'files', v_count, 'soft', true), v_role);

  return jsonb_build_object('ok', true, 'role', v_role,
    'message', '문서를 삭제했습니다 — 대표자 마스터는 [🗑 삭제한 문서]에서 되살릴 수 있습니다.');
end;
$$;

create or replace function public.kppgf_docs_restore(p_pw text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role text := public.kppgf_docs_role(p_pw);
  v_doc  public.kppgf_official_docs;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'status', 401, 'error', 'DENIED',
      'message', '관리자 로그인이 필요합니다.');
  end if;
  if v_role <> 'master' then
    return jsonb_build_object('ok', false, 'status', 403, 'error', 'FORBIDDEN',
      'message', '문서 복구는 대표자 마스터만 할 수 있습니다.');
  end if;

  select * into v_doc from public.kppgf_official_docs where id = p_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'status', 404, 'error', 'NOT_FOUND',
      'message', '그 문서를 찾을 수 없습니다.');
  end if;

  update public.kppgf_official_docs
     set is_deleted = false, deleted_at = null, deleted_by_role = null, deleted_by_name = null,
         updated_at = now()
   where id = p_id;

  perform public.kppgf_docs_log(p_id, v_doc.title, 'restore', '{}'::jsonb, v_role);

  return jsonb_build_object('ok', true, 'role', v_role, 'message', '문서를 되살렸습니다.');
end;
$$;

-- ---------------------------------------------------------------------------
-- 11) 변경 이력 (대표자 마스터 전용)
-- ---------------------------------------------------------------------------
create or replace function public.kppgf_docs_audit(
  p_pw text,
  p_doc_id uuid default null,
  p_limit integer default 60
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role text := public.kppgf_docs_role(p_pw);
  v_logs jsonb;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'status', 401, 'error', 'DENIED',
      'message', '관리자 로그인이 필요합니다.');
  end if;
  if v_role <> 'master' then
    return jsonb_build_object('ok', false, 'status', 403, 'error', 'FORBIDDEN',
      'message', '변경 이력은 대표자 마스터만 볼 수 있습니다.');
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', l.id, 'doc_id', l.doc_id, 'doc_title', l.doc_title, 'action', l.action,
           'detail', l.detail, 'actor_role', l.actor_role, 'actor_name', l.actor_name,
           'created_at', l.created_at
         ) order by l.created_at desc), '[]'::jsonb)
    into v_logs
    from (
      select * from public.kppgf_docs_audit_logs
       where (p_doc_id is null or doc_id = p_doc_id)
       order by created_at desc
       limit greatest(1, least(coalesce(p_limit, 60), 300))
    ) l;

  return jsonb_build_object('ok', true, 'role', v_role, 'logs', v_logs);
end;
$$;

-- ---------------------------------------------------------------------------
-- 12) 실행 권한 — 홈페이지(anon 키)가 부를 수 있는 함수만 열어 둡니다.
--     (표에는 권한을 주지 않습니다 — 위 2) 참고)
-- ---------------------------------------------------------------------------
revoke all on function public.kppgf_docs_list(text, boolean) from public;
revoke all on function public.kppgf_docs_get(text, uuid) from public;
revoke all on function public.kppgf_docs_file(text, uuid) from public;
revoke all on function public.kppgf_docs_upsert(text, uuid, date, text, text, text) from public;
revoke all on function public.kppgf_docs_file_add(text, uuid, text, text, text, integer, text) from public;
revoke all on function public.kppgf_docs_file_remove(text, uuid) from public;
revoke all on function public.kppgf_docs_delete(text, uuid) from public;
revoke all on function public.kppgf_docs_restore(text, uuid) from public;
revoke all on function public.kppgf_docs_audit(text, uuid, integer) from public;

grant execute on function public.kppgf_docs_list(text, boolean)                                to anon, authenticated;
grant execute on function public.kppgf_docs_get(text, uuid)                                    to anon, authenticated;
grant execute on function public.kppgf_docs_file(text, uuid)                                   to anon, authenticated;
grant execute on function public.kppgf_docs_upsert(text, uuid, date, text, text, text)          to anon, authenticated;
grant execute on function public.kppgf_docs_file_add(text, uuid, text, text, text, integer, text) to anon, authenticated;
grant execute on function public.kppgf_docs_file_remove(text, uuid)                            to anon, authenticated;
grant execute on function public.kppgf_docs_delete(text, uuid)                                 to anon, authenticated;
grant execute on function public.kppgf_docs_restore(text, uuid)                                to anon, authenticated;
grant execute on function public.kppgf_docs_audit(text, uuid, integer)                         to anon, authenticated;

comment on table public.kppgf_official_docs       is 'KPPGF 회의록·공식문서 보관함 — 문서 한 건(논리삭제)';
comment on table public.kppgf_official_doc_files  is 'KPPGF 회의록·공식문서 첨부 — 스캔 사진·PDF·HWPX base64';
comment on table public.kppgf_docs_audit_logs     is 'KPPGF 회의록·공식문서 변경 이력(등록·수정·첨부·삭제·복구)';
