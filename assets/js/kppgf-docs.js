/* ============================================================================
   📁 회의록·문서함 — 이사회 회의록·공식문서 영구 보관함 (KPPGF 전용)

   · 관리자 툴바 [📁 회의록·문서함] 으로만 열립니다(관리자 로그인 필요).
   · 일반 방문객 화면에는 이 화면도, 이 버튼도 나오지 않습니다.
   · DB: supabase/add_official_docs_20261210.sql 의 kppgf_docs_* RPC 만 사용합니다.
     열람·등록·수정 = 관리자(마스터·직원) / 삭제·복구·첨부삭제 = 대표자 마스터
   · 등록: 휴대폰 사진 찍기·여러 장 선택 · PC Ctrl+V 붙여넣기 · 끌어다 놓기
     사진은 긴 변 1400px · JPEG 0.78 로 자동 압축(원본 → 압축 용량 안내)
     PDF · HWPX 는 압축 없이 그대로(1개 5MB 까지)
   · 폰트: Pretendard 고딕 계열만 (사이트 --sans 를 그대로 물려받습니다)
   ========================================================================== */
(function () {
  'use strict';
  if (window.__kppgfDocsLoaded) return;
  window.__kppgfDocsLoaded = true;

  /* ===== SITE CONFIG ===== */
  var CFG = {
    site: 'kppgf',
    brand: 'KPPGF',
    alias: 'KppgfDocs',
    adminEvent: 'kppgf:admin',
    sqlFile: 'add_official_docs_20261210.sql',
    sqlPath: 'documents/kppgf-homepage/supabase/add_official_docs_20261210.sql',
    sqlEditor: 'https://supabase.com/dashboard/project/pcfthkmrmffhkmfoebep/sql/new',
    maxFile: 5 * 1024 * 1024,        /* 첨부 1개 5MB */
    maxDoc: 40 * 1024 * 1024,        /* 문서 합계 40MB */
    maxFiles: 60,
    db: function () { return (window.KppgfDB && window.KppgfDB.config) || null; },
    isAdmin: function () { return !!(window.KppgfDB && window.KppgfDB.isAdmin && window.KppgfDB.isAdmin()); },
    isMaster: function () { return !!(window.KppgfDB && window.KppgfDB.isMaster && window.KppgfDB.isMaster()); },
    adminSecret: function () { return (window.KppgfDB && window.KppgfDB.adminSecret) ? window.KppgfDB.adminSecret() : ''; }
  };
  /* ===== /SITE CONFIG ===== */

  /* 구분 — 등록 화면 버튼과 목록 탭이 같은 값을 씁니다(DB kppgf_docs_kind_ok 와 일치) */
  var KINDS = [
    { key: 'regular',       label: '정기이사회',       tab: '정기이사회' },
    { key: 'extraordinary', label: '임시이사회',       tab: '임시이사회' },
    { key: 'standing',      label: '상임이사회',       tab: '상임이사회' },
    { key: 'general',       label: '총회',             tab: '총회' },
    { key: 'city',          label: '대구시 공문·인가', tab: '대구시 공문·인가' },
    { key: 'etc',           label: '기타 공식문서',    tab: '기타' }
  ];
  var ACT_LABEL = {
    create: '등록', update: '수정', file_add: '첨부 추가',
    file_remove: '첨부 삭제', delete: '삭제', restore: '복구'
  };

  var S = {
    built: false, open: false, busy: false,
    role: '', roleName: '',
    docs: [], years: [], counts: {},
    q: '', year: '', kind: '', showDeleted: false,
    view: null, viewFiles: [], viewIdx: 0, cache: {}, failed: {}, loadingId: '', prefetching: false,
    edit: null, pending: [], exFiles: [],
    prog: null
  };

  /* ---------------- 작은 도구 ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  function fmtBytes(n) {
    n = Number(n || 0);
    if (!n) return '0B';
    if (n < 1024) return n + 'B';
    if (n < 1024 * 1024) return Math.round(n / 1024) + 'KB';
    return (n / (1024 * 1024)).toFixed(1) + 'MB';
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function kindOf(key) {
    for (var i = 0; i < KINDS.length; i++) if (KINDS[i].key === key) return KINDS[i];
    return { key: key || 'etc', label: '기타 공식문서', tab: '기타' };
  }
  function kindLabel(key) { return kindOf(key).label; }
  function dateDot(s) { return String(s || '').replace(/-/g, '.'); }
  function dateKo(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    return m ? (m[1] + '년 ' + Number(m[2]) + '월 ' + Number(m[3]) + '일') : String(s || '');
  }
  function safeName(v) {
    return String(v == null ? '' : v)
      .replace(/[\\/:*?"<>|\r\n\t]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^\.+/, '')
      .trim()
      .slice(0, 80) || '문서';
  }
  function extOf(name) {
    var m = /\.([A-Za-z0-9]{1,6})$/.exec(String(name || ''));
    return m ? m[1].toLowerCase() : '';
  }
  function b64Bytes(b64) { return Math.floor(String(b64 || '').replace(/=+$/, '').length * 3 / 4); }

  /* ---------------- 토스트 ---------------- */
  var toastT = null;
  function toast(msg, sub) {
    var host = $('#kdfToast');
    if (!host) return;
    host.innerHTML = '<b>' + esc(msg) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '');
    host.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { host.classList.remove('on'); }, 4200);
  }

  /* ---------------- DB (PostgREST RPC) ---------------- */
  function rpc(name, args, timeout) {
    var c = CFG.db();
    if (!c || !c.url || !c.key) return Promise.resolve({ ok: false, status: 0, offline: true, data: null });
    var base = String(c.url).replace(/\/+$/, '');
    var ctrl = null, timer = null;
    var init = {
      method: 'POST', cache: 'no-store',
      headers: { apikey: c.key, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    };
    if (typeof window.AbortController !== 'undefined') {
      ctrl = new window.AbortController();
      init.signal = ctrl.signal;
    }
    var run = fetch(base + '/rest/v1/rpc/' + name, init).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        return { ok: res.ok, status: res.status, data: data };
      });
    }).catch(function (err) {
      return { ok: false, status: 0, offline: true, error: String((err && err.message) || err) };
    });
    var guard = new Promise(function (resolve) {
      timer = setTimeout(function () {
        try { if (ctrl) ctrl.abort(); } catch (e) {}
        resolve({ ok: false, status: 0, offline: true, error: 'timeout' });
      }, timeout || 20000);
    });
    return Promise.race([run, guard]).then(function (r) { clearTimeout(timer); return r; });
  }
  function call(name, args, timeout) {
    return rpc(name, args, timeout).then(function (r) {
      var d = r.data || {};
      if (d && typeof d === 'object' && typeof d.ok === 'boolean') return d;
      if (r.status === 413) {
        return { ok: false, error: 'TOO_LARGE', status: 413,
                 message: '파일이 너무 큽니다 — 5MB 이하로 나누어 올려 주세요.' };
      }
      if (r.status === 404 || r.status === 400) {
        var raw = JSON.stringify(d || {});
        if (r.status === 404 || /PGRST202|does not exist|schema cache/i.test(raw)) {
          return { ok: false, error: 'NOT_INSTALLED', status: r.status };
        }
        return { ok: false, error: 'BAD_REQUEST', status: r.status, message: raw.slice(0, 200) };
      }
      if (r.status === 0 || r.offline) return { ok: false, error: 'OFFLINE' };
      return { ok: false, error: 'SERVER', status: r.status };
    });
  }
  function errText(r) {
    if (!r) return '알 수 없는 문제가 생겼습니다.';
    if (r.error === 'OFFLINE') return '지금은 서버에 연결할 수 없습니다 — 인터넷 연결을 확인해 주세요.';
    if (r.error === 'NOT_INSTALLED') return '문서함 DB가 아직 설치되지 않았습니다 — Supabase SQL Editor에서 ' + CFG.sqlFile + ' 를 실행해 주세요.';
    if (r.error === 'DENIED') return '관리자 로그인이 필요합니다 — 관리자로 다시 로그인해 주세요.';
    if (r.error === 'FORBIDDEN') return r.message || '이 작업은 대표자 마스터만 할 수 있습니다.';
    if (r.error === 'TOO_LARGE') return r.message || '파일이 너무 큽니다 — 나누어 올려 주세요.';
    return r.message || '저장하지 못했습니다 — 잠시 후 다시 시도해 주세요.';
  }
  function secret() { return String(CFG.adminSecret() || ''); }
  function masterNow() { return S.role === 'master' || (S.role === '' && CFG.isMaster()); }

  /* ---------------- 화면 뼈대 ---------------- */
  function build() {
    if (S.built) return;
    var root = document.createElement('div');
    root.id = 'kdfRoot';
    root.className = 'kdf';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML =
      '<div class="kdf__scrim" data-kdf-close="1"></div>' +
      '<div class="kdf__sheet" role="dialog" aria-modal="true" aria-labelledby="kdfTitle">' +
        '<div class="kdf__hd">' +
          '<div class="kdf__ttl"><b id="kdfTitle">📁 회의록·문서함</b>' +
            '<span class="kdf__sub">' + esc(CFG.brand) + ' ADMIN · 이사회 회의록 · 공식문서 영구 보관</span></div>' +
          '<span class="kdf__role" id="kdfRole" hidden></span>' +
          '<button type="button" class="kdf__x" id="kdfClose" aria-label="문서함 닫기">✕</button>' +
        '</div>' +
        '<div class="kdf__prog" id="kdfProg" hidden><i></i><span></span></div>' +
        '<div class="kdf__body" id="kdfBody"></div>' +
      '</div>' +

      /* 상세 보기 */
      '<div class="kdf__panelWrap" id="kdfViewPanel" aria-hidden="true">' +
        '<div class="kdf__panelScrim" data-kdf-view-close="1"></div>' +
        '<div class="kdf__panel kdf__panel--view" role="dialog" aria-modal="true" aria-labelledby="kdfViewTitle">' +
          '<div class="kdf__panelHd"><b id="kdfViewTitle">문서 보기</b>' +
            '<button type="button" class="kdf__x kdf__x--dark" id="kdfViewClose" aria-label="닫기">✕</button></div>' +
          '<div class="kdf__panelBd" id="kdfViewBody"></div>' +
        '</div>' +
      '</div>' +

      /* 등록·수정 */
      '<div class="kdf__panelWrap" id="kdfFormPanel" aria-hidden="true">' +
        '<div class="kdf__panelScrim" data-kdf-form-close="1"></div>' +
        '<div class="kdf__panel kdf__panel--form" role="dialog" aria-modal="true" aria-labelledby="kdfFormTitle">' +
          '<div class="kdf__panelHd"><b id="kdfFormTitle">새 문서 등록</b>' +
            '<button type="button" class="kdf__x kdf__x--dark" id="kdfFormClose" aria-label="닫기">✕</button></div>' +
          '<div class="kdf__panelBd" id="kdfFormBody"></div>' +
        '</div>' +
      '</div>' +

      /* 변경 이력 (마스터) */
      '<div class="kdf__panelWrap" id="kdfHistPanel" aria-hidden="true">' +
        '<div class="kdf__panelScrim" data-kdf-hist-close="1"></div>' +
        '<div class="kdf__panel kdf__panel--hist" role="dialog" aria-modal="true" aria-labelledby="kdfHistTitle">' +
          '<div class="kdf__panelHd"><b id="kdfHistTitle">🕘 변경 이력</b>' +
            '<button type="button" class="kdf__x kdf__x--dark" id="kdfHistClose" aria-label="닫기">✕</button></div>' +
          '<div class="kdf__panelBd" id="kdfHistBody"></div>' +
        '</div>' +
      '</div>' +

      /* 확인 창 */
      '<div class="kdf__panelWrap kdf__panelWrap--confirm" id="kdfConfirm" aria-hidden="true">' +
        '<div class="kdf__panelScrim" data-kdf-confirm-close="1"></div>' +
        '<div class="kdf__panel kdf__panel--confirm" role="alertdialog" aria-modal="true" aria-labelledby="kdfConfirmTitle">' +
          '<div class="kdf__panelBd" id="kdfConfirmBody"></div>' +
        '</div>' +
      '</div>' +

      '<div class="kdf__toast" id="kdfToast" role="status" aria-live="polite"></div>';

    document.body.appendChild(root);
    S.built = true;

    root.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-kdf-close]')) { closeDocs(); return; }
      if (t.closest('[data-kdf-view-close]')) { closePanel('kdfViewPanel'); return; }
      if (t.closest('[data-kdf-form-close]')) { closeForm(); return; }
      if (t.closest('[data-kdf-hist-close]')) { closePanel('kdfHistPanel'); return; }
      if (t.closest('[data-kdf-confirm-close]')) { closeConfirm(); return; }
      var act = t.closest('[data-act]');
      if (act) { onAct(act.getAttribute('data-act'), act); }
    });

    $('#kdfViewClose', root).addEventListener('click', function () { closePanel('kdfViewPanel'); });
    $('#kdfHistClose', root).addEventListener('click', function () { closePanel('kdfHistPanel'); });
    $('#kdfFormClose', root).addEventListener('click', closeForm);
    $('#kdfClose', root).addEventListener('click', function () { closeDocs(); });

    /* 뒤로 가기 — 사이트 공통 스택(__pickleBack)에 이겨 둡니다 */
    if (window.__pickleBack && window.__pickleBack.register) {
      window.__pickleBack.register(function () {
        if ($('#kdfConfirm') && $('#kdfConfirm').classList.contains('on')) { closeConfirm(); return true; }
        if ($('#kdfHistPanel') && $('#kdfHistPanel').classList.contains('on')) { closePanel('kdfHistPanel'); return true; }
        if ($('#kdfFormPanel') && $('#kdfFormPanel').classList.contains('on')) { closeForm(); return true; }
        if ($('#kdfViewPanel') && $('#kdfViewPanel').classList.contains('on')) { closePanel('kdfViewPanel'); return true; }
        if ($('#kdfRoot') && $('#kdfRoot').classList.contains('on')) { closeDocs(true); return true; }
        return false;
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      var order = ['kdfConfirm', 'kdfHistPanel', 'kdfViewPanel'];
      for (var i = 0; i < order.length; i++) {
        var p = $('#' + order[i]);
        if (p && p.classList.contains('on')) { closePanel(order[i]); return; }
      }
      var f = $('#kdfFormPanel');
      if (f && f.classList.contains('on')) { closeForm(); return; }
    });

    wirePaste();
  }

  function lockBody(on) {
    if (on) document.body.classList.add('kdf-lock');
    else if (!($('#kdfRoot') && $('#kdfRoot').classList.contains('on'))) document.body.classList.remove('kdf-lock');
  }
  function openPanel(id) {
    var p = $('#' + id);
    if (!p) return;
    p.classList.add('on');
    p.setAttribute('aria-hidden', 'false');
    document.body.classList.add('kdf-lock');
  }
  function closePanel(id) {
    var p = $('#' + id);
    if (!p || !p.classList.contains('on')) return;
    p.classList.remove('on');
    p.setAttribute('aria-hidden', 'true');
    lockBody(false);
  }

  /* ---------------- 열기 / 닫기 ---------------- */
  function openDocs() {
    build();
    if (!CFG.isAdmin() || !secret()) {
      toast('관리자 로그인 후 열 수 있습니다', '관리자 모드로 들어온 뒤 📁 회의록·문서함을 눌러 주세요');
      return;
    }
    S.role = CFG.isMaster() ? 'master' : 'staff';
    S.roleName = S.role === 'master' ? '대표자 마스터' : '직원 실무';
    var root = $('#kdfRoot');
    root.classList.add('on');
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('kdf-lock');
    S.open = true;
    paintRole();
    renderMain(true);
  }
  function closeDocs(silent) {
    var root = $('#kdfRoot');
    if (!root) return;
    ['kdfConfirm', 'kdfHistPanel', 'kdfViewPanel', 'kdfFormPanel'].forEach(function (id) {
      var p = $('#' + id);
      if (p) { p.classList.remove('on'); p.setAttribute('aria-hidden', 'true'); }
    });
    S.pending = []; S.exFiles = []; S.edit = null;
    root.classList.remove('on');
    root.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('kdf-lock');
    S.open = false;
    hideProg();
    void silent;
  }
  function paintRole() {
    var el = $('#kdfRole');
    if (!el) return;
    el.hidden = false;
    el.textContent = S.role === 'master' ? '👑 대표자 마스터' : '👤 직원 실무';
    el.className = 'kdf__role' + (S.role === 'master' ? ' kdf__role--master' : '');
  }

  /* ---------------- 목록 ---------------- */
  function renderMain(first) {
    var body = $('#kdfBody');
    if (!body) return Promise.resolve();
    if (first && !S.docs.length) body.innerHTML = '<div class="kdf__loading">문서함을 불러오는 중…</div>';
    return loadList().then(function (r) {
      if (!r.ok) {
        body.innerHTML = '<div class="kdf__empty kdf__empty--bad">' + esc(errText(r)) +
          (r.error === 'NOT_INSTALLED' ? '<br><a class="kdf__lnk" href="' + esc(CFG.sqlEditor) + '" target="_blank" rel="noopener">Supabase SQL Editor 열기 ↗</a>' : '') +
          '</div>';
        return r;
      }
      S.role = r.role || S.role;
      S.roleName = r.role_name || (S.role === 'master' ? '대표자 마스터' : '직원 실무');
      S.docs = r.docs || [];
      S.years = r.years || [];
      S.counts = r.counts || {};
      if (r.limits) {
        if (r.limits.file_bytes) CFG.maxFile = r.limits.file_bytes;
        if (r.limits.doc_bytes) CFG.maxDoc = r.limits.doc_bytes;
        if (r.limits.files_per_doc) CFG.maxFiles = r.limits.files_per_doc;
      }
      paintRole();
      renderShell();
      return r;
    });
  }

  function loadList() {
    return call('kppgf_docs_list', {
      p_pw: secret(),
      p_include_deleted: !!(masterNow() && S.showDeleted)
    }, 20000);
  }

  function yearList() {
    var out = [], seen = {};
    (S.years || []).forEach(function (y) { if (!seen[y]) { seen[y] = 1; out.push(String(y)); } });
    var cur = String(new Date().getFullYear());
    if (!seen[cur]) out.unshift(cur);
    out.sort(function (a, b) { return Number(b) - Number(a); });
    return out;
  }

  function filtered() {
    var q = String(S.q || '').toLowerCase().replace(/\s+/g, '');
    return S.docs.filter(function (d) {
      if (!S.showDeleted && d.is_deleted) return false;
      if (S.year && String(d.doc_date).slice(0, 4) !== S.year) return false;
      if (S.kind && d.kind !== S.kind) return false;
      if (!q) return true;
      var hay = [d.title, d.memo, d.doc_date, dateDot(d.doc_date), dateKo(d.doc_date),
                 kindLabel(d.kind), (d.files || []).map(function (f) { return f.filename; }).join(' ')]
                .join(' ').toLowerCase().replace(/\s+/g, '');
      return hay.indexOf(q) >= 0;
    });
  }

  function renderShell() {
    var body = $('#kdfBody');
    var years = yearList();
    var tabs = '<button type="button" class="kdf__tab' + (S.kind === '' ? ' on' : '') + '" data-act="kind" data-kind="" aria-pressed="' + (S.kind === '' ? 'true' : 'false') + '">전체</button>' +
      KINDS.map(function (k) {
        var n = S.counts[k.key] || 0;
        return '<button type="button" class="kdf__tab' + (S.kind === k.key ? ' on' : '') + '" data-act="kind" data-kind="' + k.key + '" aria-pressed="' + (S.kind === k.key ? 'true' : 'false') + '">' +
          esc(k.tab) + (n ? '<i>' + n + '</i>' : '') + '</button>';
      }).join('');

    body.innerHTML =
      '<div class="kdf__tools">' +
        '<div class="kdf__searchRow">' +
          '<label class="kdf__search" for="kdfQ">' +
            '<span aria-hidden="true">🔍</span>' +
            '<input id="kdfQ" type="search" autocomplete="off" placeholder="제목 · 날짜 · 메모로 찾기 (예: 2026 이사회)" value="' + esc(S.q) + '" aria-label="문서 검색" />' +
          '</label>' +
          '<select id="kdfYear" class="kdf__year" aria-label="연도 선택">' +
            '<option value="">전체 연도</option>' +
            years.map(function (y) { return '<option value="' + y + '"' + (S.year === y ? ' selected' : '') + '>' + y + '년</option>'; }).join('') +
          '</select>' +
        '</div>' +
        '<div class="kdf__actRow">' +
          '<button type="button" class="kdf__new" data-act="new">＋ 새 문서 등록</button>' +
          '<button type="button" class="kdf__zip" data-act="zipAll" title="지금 화면에 보이는 문서를 날짜_구분_제목 폴더로 나누어 ZIP 파일 1개로 받습니다">🗂️ 한꺼번에 받기 (ZIP)</button>' +
          (masterNow() ? '<button type="button" class="kdf__trash' + (S.showDeleted ? ' on' : '') + '" data-act="trash" aria-pressed="' + (S.showDeleted ? 'true' : 'false') + '">🗑 삭제한 문서' + (S.showDeleted ? ' 보는 중' : '') + '</button>' : '') +
        '</div>' +
        '<div class="kdf__tabs" role="group" aria-label="구분으로 보기">' + tabs + '</div>' +
      '</div>' +
      '<div id="kdfList" class="kdf__list"></div>';

    var q = $('#kdfQ');
    if (q) q.addEventListener('input', function () { S.q = this.value; renderList(); });
    var ys = $('#kdfYear');
    if (ys) ys.addEventListener('change', function () { S.year = this.value; renderList(); });

    renderList();
  }

  function renderList() {
    var host = $('#kdfList');
    if (!host) return;
    var list = filtered();
    var files = 0, bytes = 0;
    list.forEach(function (d) { files += Number(d.file_count || 0); bytes += Number(d.total_bytes || 0); });

    var head = '<div class="kdf__count">' + (list.length ? ('문서 <b>' + num(list.length) + '</b>건 · 첨부 <b>' + num(files) + '</b>개 · <b>' + fmtBytes(bytes) + '</b>') : '찾은 문서가 없습니다') +
      (S.showDeleted ? ' · <span class="kdf__count--del">삭제한 문서 포함</span>' : '') + '</div>';

    if (!list.length) {
      host.innerHTML = head + '<div class="kdf__empty">' +
        (S.q || S.year || S.kind ? '이 조건에 맞는 문서가 없습니다 — 검색어를 지우거나 [전체]를 눌러 보세요.' :
          '아직 등록된 문서가 없습니다.<br><b>＋ 새 문서 등록</b>을 눌러 이사회 회의록 사진을 올려 주세요.') +
        '</div>';
      return;
    }

    host.innerHTML = head + list.map(function (d) {
      var k = kindOf(d.kind);
      var imgs = (d.files || []).filter(function (f) { return f.fkind === 'image'; }).length;
      var others = (d.files || []).length - imgs;
      var meta = [];
      if (imgs) meta.push('사진 ' + imgs + '장');
      if (others) meta.push('파일 ' + others + '개');
      if (d.total_bytes) meta.push(fmtBytes(d.total_bytes));
      meta.push('등록 ' + (d.created_by_name || '관리자'));
      return '<div class="kdf__row' + (d.is_deleted ? ' is-del' : '') + '" data-id="' + esc(d.id) + '">' +
        '<button type="button" class="kdf__rowMain" data-act="view" data-id="' + esc(d.id) + '">' +
          '<span class="kdf__rowDate"><b>' + esc(String(d.doc_date).slice(5).replace('-', '.')) + '</b><i>' + esc(String(d.doc_date).slice(0, 4)) + '</i></span>' +
          '<span class="kdf__rowBody">' +
            '<span class="kdf__chip kdf__chip--' + esc(k.key) + '">' + esc(k.label) + '</span>' +
            (d.is_deleted ? '<span class="kdf__chip kdf__chip--del">삭제됨</span>' : '') +
            '<b class="kdf__rowT">' + esc(d.title) + '</b>' +
            (d.memo ? '<span class="kdf__rowM">' + esc(String(d.memo).slice(0, 90)) + '</span>' : '') +
            '<span class="kdf__rowMeta">📎 ' + esc(meta.join(' · ')) + '</span>' +
          '</span>' +
          '<span class="kdf__rowGo">보기 <i aria-hidden="true">›</i></span>' +
        '</button>' +
        '<div class="kdf__rowActs">' +
          (d.is_deleted ? '<button type="button" class="kdf__mini kdf__mini--ok" data-act="restore" data-id="' + esc(d.id) + '">되살리기</button>' :
            '<button type="button" class="kdf__mini" data-act="dl" data-id="' + esc(d.id) + '">받기</button>' +
            '<button type="button" class="kdf__mini" data-act="edit" data-id="' + esc(d.id) + '">수정</button>' +
            (masterNow() ? '<button type="button" class="kdf__mini kdf__mini--del" data-act="del" data-id="' + esc(d.id) + '">삭제</button>' : '')) +
        '</div>' +
      '</div>';
    }).join('');
  }

  function docById(id) {
    for (var i = 0; i < S.docs.length; i++) if (S.docs[i].id === id) return S.docs[i];
    return null;
  }

  /* ---------------- 상세 보기 ---------------- */
  function openView(id) {
    var d = docById(id);
    if (!d) return;
    S.view = d;
    S.viewFiles = d.files || [];
    S.viewIdx = 0;
    S.failed = {};
    S.loadingId = '';
    S.prefetching = false;
    openPanel('kdfViewPanel');
    renderView();
  }

  function renderView() {
    var d = S.view, body = $('#kdfViewBody');
    if (!d || !body) return;
    var titleEl = $('#kdfViewTitle');
    if (titleEl) titleEl.textContent = d.title;
    var k = kindOf(d.kind);
    var f = S.viewFiles[S.viewIdx];

    body.innerHTML =
      '<div class="kdf__vHead">' +
        '<span class="kdf__chip kdf__chip--' + esc(k.key) + '">' + esc(k.label) + '</span>' +
        '<span class="kdf__vDate">📅 ' + esc(dateKo(d.doc_date)) + '</span>' +
        (d.is_deleted ? '<span class="kdf__chip kdf__chip--del">삭제된 문서</span>' : '') +
      '</div>' +
      (d.memo ? '<p class="kdf__vMemo">' + esc(d.memo).replace(/\n/g, '<br>') + '</p>' : '') +
      '<div class="kdf__viewer" id="kdfViewer">' + viewerHtml(f) + '</div>' +
      (S.viewFiles.length > 1 ? thumbsHtml() : '') +
      '<div class="kdf__vInfo">' +
        '📎 첨부 <b>' + num(S.viewFiles.length) + '</b>개 · <b>' + fmtBytes(d.total_bytes) + '</b>' +
        '<span>등록 ' + esc(d.created_by_name || '관리자') + ' · ' + esc(String(d.created_at || '').slice(0, 10)) + '</span>' +
      '</div>' +
      (S.viewFiles.length ? fileListHtml() : '<div class="kdf__empty kdf__empty--sm">첨부 파일이 없습니다 — [수정]에서 사진을 올려 주세요.</div>') +
      '<div class="kdf__vActs">' +
        (S.viewFiles.length && !d.is_deleted ? '<button type="button" class="kdf__btn kdf__btn--main" data-act="dlDoc" data-id="' + esc(d.id) + '">⬇ ' + (S.viewFiles.length > 1 ? '이 문서 ZIP 으로 받기' : '내려받기') + '</button>' : '') +
        (!d.is_deleted ? '<button type="button" class="kdf__btn" data-act="edit" data-id="' + esc(d.id) + '">✏️ 수정</button>' : '') +
        (masterNow() ? '<button type="button" class="kdf__btn" data-act="hist" data-id="' + esc(d.id) + '">🕘 변경 이력</button>' : '') +
        (masterNow() && !d.is_deleted ? '<button type="button" class="kdf__btn kdf__btn--del" data-act="del" data-id="' + esc(d.id) + '">🗑 삭제</button>' : '') +
        (masterNow() && d.is_deleted ? '<button type="button" class="kdf__btn kdf__btn--main" data-act="restore" data-id="' + esc(d.id) + '">↩ 되살리기</button>' : '') +
      '</div>' +
      '<p class="kdf__note">' + (masterNow() ? '대표자 마스터는 삭제·복구·첨부 삭제를 할 수 있습니다.' : '직원용 실무는 등록·수정·열람·내려받기까지 가능합니다 — 삭제는 대표자 마스터만 합니다.') + '</p>';

    var prev = $('#kdfPrev'), next = $('#kdfNext');
    if (prev) prev.addEventListener('click', function () { stepView(-1); });
    if (next) next.addEventListener('click', function () { stepView(1); });

    loadCurrent();
    prefetchThumbs();
  }

  function isHeic(f) { return /heic|heif/i.test(String((f && f.mime) || '')); }

  function viewerHtml(f) {
    if (!f) return '<div class="kdf__empty kdf__empty--sm">첨부 파일이 없습니다.</div>';
    var pos = S.viewFiles.indexOf(f);
    var nav = '';
    if (S.viewFiles.length > 1) {
      var arwL = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>';
      var arwR = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>';
      nav = '<button type="button" class="kdf__arrow kdf__arrow--l" id="kdfPrev" aria-label="이전 파일"' + (pos <= 0 ? ' disabled' : '') + '>' + arwL + '</button>' +
            '<button type="button" class="kdf__arrow kdf__arrow--r" id="kdfNext" aria-label="다음 파일"' + (pos >= S.viewFiles.length - 1 ? ' disabled' : '') + '>' + arwR + '</button>';
    }
    var counter = '<span class="kdf__counter">' + (pos + 1) + ' / ' + S.viewFiles.length + '</span>';

    if (f.fkind === 'image' && !isHeic(f)) {
      var hit = S.cache[f.id];
      var inner = hit
        ? '<img class="kdf__img" src="' + hit + '" alt="' + esc(f.filename) + '" />'
        : '<div class="kdf__ph">' + (S.failed[f.id] ? '사진을 불러오지 못했습니다 — [받기]로 내려받아 확인해 주세요.' : '사진을 불러오는 중…') + '</div>';
      return '<div class="kdf__stage">' + inner + nav + counter + '</div>' +
             '<div class="kdf__fname">' + esc(f.filename) + ' · ' + fmtBytes(f.bytes) + '</div>';
    }

    var ico = f.fkind === 'image' ? '🖼' : (f.fkind === 'pdf' ? '📄' : (f.fkind === 'hwpx' ? '📝' : '📎'));
    var note = isHeic(f) ? '<span class="kdf__docMeta">아이폰 HEIC 사진은 브라우저 미리보기가 안 됩니다 — 내려받아 확인해 주세요.</span>' : '';
    return '<div class="kdf__stage kdf__stage--doc">' +
        '<div class="kdf__docIco" aria-hidden="true">' + ico + '</div>' +
        '<b class="kdf__docName">' + esc(f.filename) + '</b>' +
        '<span class="kdf__docMeta">' + esc(String(f.mime || '')) + ' · ' + fmtBytes(f.bytes) + '</span>' +
        note +
        '<div class="kdf__docBtns">' +
          (f.fkind === 'pdf' ? '<button type="button" class="kdf__btn kdf__btn--main" data-act="openFile" data-fid="' + esc(f.id) + '">👀 새 창에서 열기</button>' : '') +
          '<button type="button" class="kdf__btn" data-act="dlFile" data-fid="' + esc(f.id) + '">⬇ 내려받기</button>' +
        '</div>' + nav + counter +
      '</div>';
  }

  function thumbsHtml() {
    return '<div class="kdf__thumbs" role="group" aria-label="첨부 고르기">' +
      S.viewFiles.map(function (f, i) {
        var ico = f.fkind === 'image' ? '🖼' : (f.fkind === 'pdf' ? '📄' : (f.fkind === 'hwpx' ? '📝' : '📎'));
        var hit = (!isHeic(f) && S.cache[f.id]) ? S.cache[f.id] : '';
        return '<button type="button" class="kdf__thumb' + (i === S.viewIdx ? ' on' : '') + '" data-act="idx" data-idx="' + i + '" title="' + esc(f.filename) + '">' +
          (hit ? '<img src="' + hit + '" alt="" />' : '<span aria-hidden="true">' + ico + '</span>') +
          '<i>' + (i + 1) + '</i></button>';
      }).join('') +
    '</div>';
  }

  function fileListHtml() {
    return '<ul class="kdf__files">' + S.viewFiles.map(function (f, i) {
      var ico = f.fkind === 'image' ? '🖼' : (f.fkind === 'pdf' ? '📄' : (f.fkind === 'hwpx' ? '📝' : '📎'));
      return '<li>' +
        '<button type="button" class="kdf__fileMain" data-act="idx" data-idx="' + i + '">' +
          '<span class="kdf__fileIco" aria-hidden="true">' + ico + '</span>' +
          '<span class="kdf__fileT">' + esc(f.filename) + '</span>' +
          '<span class="kdf__fileS">' + fmtBytes(f.bytes) + (i === S.viewIdx ? ' · 보는 중' : '') + '</span>' +
        '</button>' +
        '<button type="button" class="kdf__mini" data-act="dlFile" data-fid="' + esc(f.id) + '">받기</button>' +
        (masterNow() ? '<button type="button" class="kdf__mini kdf__mini--del" data-act="delFile" data-fid="' + esc(f.id) + '">지우기</button>' : '') +
      '</li>';
    }).join('') + '</ul>';
  }

  function stepView(delta) {
    var i = S.viewIdx + delta;
    if (i < 0 || i >= S.viewFiles.length) return;
    S.viewIdx = i;
    renderView();
  }

  function loadCurrent() {
    var f = S.viewFiles[S.viewIdx];
    if (!f) return;
    if (f.fkind !== 'image' || isHeic(f)) return;
    if (S.cache[f.id] || S.failed[f.id] || S.loadingId === f.id) return;
    S.loadingId = f.id;
    ensureImage(f.id).then(function () {
      S.loadingId = '';
      if (S.view && S.viewFiles[S.viewIdx] && S.viewFiles[S.viewIdx].id === f.id) renderView();
    });
  }


  function ensureImage(fileId) {
    if (S.cache[fileId]) return Promise.resolve(S.cache[fileId]);
    return call('kppgf_docs_file', { p_pw: secret(), p_file_id: fileId }, 60000).then(function (r) {
      if (!r.ok) {
        S.failed[fileId] = 1;
        toast('사진을 불러오지 못했습니다', errText(r));
        return '';
      }
      var url = 'data:' + (r.mime || 'image/jpeg') + ';base64,' + r.data;
      S.cache[fileId] = url;
      return url;
    });
  }

  function prefetchThumbs() {
    var imgs = S.viewFiles.filter(function (f) {
      return f.fkind === 'image' && !isHeic(f) && !S.cache[f.id] && !S.failed[f.id];
    });
    if (!imgs.length || S.prefetching) return;
    S.prefetching = true;
    (function step(i) {
      var cur = S.viewFiles[S.viewIdx];
      var pv = document.getElementById('kdfViewPanel');
      if (i >= imgs.length || !S.view || !S.viewFiles.length || !pv || !pv.classList.contains('on')) {
        S.prefetching = false;
        return;
      }
      var f = imgs[i];
      if (S.cache[f.id] || S.failed[f.id]) return step(i + 1);
      if (cur && cur.id === f.id) { clearTimeout(step._t); step._t = setTimeout(function () { step(i + 1); }, 400); return; }
      ensureImage(f.id).then(function () {
        var t = $('#kdfViewBody .kdf__thumbs');
        if (t && $('#kdfViewPanel') && $('#kdfViewPanel').classList.contains('on')) t.outerHTML = thumbsHtml();
        step(i + 1);
      });
    })(0);
  }

  /* ---------------- 등록 · 수정 폼 ---------------- */
  function openForm(doc) {
    build();
    S.edit = doc || null;
    S.pending = [];
    S.exFiles = doc ? (doc.files || []).slice() : [];
    openPanel('kdfFormPanel');
    renderForm();
  }

  function renderForm() {
    var d = S.edit;
    var body = $('#kdfFormBody');
    $('#kdfFormTitle').textContent = d ? '문서 수정' : '새 문서 등록';
    var kind = d ? d.kind : 'regular';
    var used = S.exFiles.reduce(function (a, f) { return a + Number(f.bytes || 0); }, 0);

    body.innerHTML =
      '<form id="kdfForm" novalidate>' +
        '<div class="kdf__field">' +
          '<label class="kdf__lb" for="kdfDate">① 날짜 <i>회의 개최일 · 공문 날짜</i></label>' +
          '<input class="kdf__in kdf__in--date" id="kdfDate" type="date" value="' + esc(d ? d.doc_date : todayStr()) + '" required />' +
        '</div>' +
        '<div class="kdf__field">' +
          '<span class="kdf__lb">② 구분 <i>아래에서 하나만 고르세요</i></span>' +
          '<div class="kdf__kinds" role="group" aria-label="문서 구분">' +
            KINDS.map(function (k) {
              return '<button type="button" class="kdf__kind' + (k.key === kind ? ' on' : '') + '" data-act="setkind" data-kind="' + k.key + '" aria-pressed="' + (k.key === kind ? 'true' : 'false') + '">' + esc(k.label) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="kdf__field">' +
          '<label class="kdf__lb" for="kdfTitleIn">③ 제목</label>' +
          '<input class="kdf__in" id="kdfTitleIn" type="text" maxlength="200" placeholder="예) 2027년 제1차 정기이사회 회의록" value="' + esc(d ? d.title : '') + '" />' +
        '</div>' +
        '<div class="kdf__field">' +
          '<label class="kdf__lb" for="kdfMemo">④ 메모 <i>선택 — 안건 요약 · 보관 위치</i></label>' +
          '<textarea class="kdf__in kdf__in--memo" id="kdfMemo" rows="3" maxlength="2000" placeholder="예) 2027 사업계획 승인 · 예산 1억 2천만원 의결 (사무국 캐비닛 A-3)">' + esc(d ? d.memo : '') + '</textarea>' +
        '</div>' +
        '<div class="kdf__field">' +
          '<span class="kdf__lb">⑤ 사진 · 파일 <i>여러 장 한 번에 올릴 수 있습니다</i></span>' +
          '<div class="kdf__drop" id="kdfDrop">' +
            '<div class="kdf__dropIco" aria-hidden="true">📷</div>' +
            '<p class="kdf__dropT">사진을 찍거나, 끌어다 놓거나, <b>Ctrl+V</b> 로 붙여넣으세요</p>' +
            '<p class="kdf__dropS">사진은 긴 변 1400px · JPEG 로 자동으로 줄여 보관합니다 (원본 → 줄인 용량 표시)</p>' +
            '<div class="kdf__pick">' +
              '<button type="button" class="kdf__pickBtn kdf__pickBtn--cam" data-act="pickCam">📷 사진 찍기</button>' +
              '<button type="button" class="kdf__pickBtn" data-act="pickFile">🖼️ 사진 · PDF · HWPX 고르기</button>' +
            '</div>' +
            '<p class="kdf__dropL">한 파일 5MB · 한 문서 합쳐 40MB 까지</p>' +
          '</div>' +
          '<input type="file" id="kdfCam" accept="image/*" capture="environment" multiple hidden />' +
          '<input type="file" id="kdfFile" accept="image/*,application/pdf,.pdf,.hwpx,.hwp" multiple hidden />' +
          '<div class="kdf__pend" id="kdfPend"></div>' +
        '</div>' +
        '<p class="kdf__err" id="kdfErr" role="alert"></p>' +
        '<div class="kdf__formActs">' +
          '<button type="button" class="kdf__btn" data-act="cancel">취소</button>' +
          '<button type="submit" class="kdf__btn kdf__btn--main kdf__btn--save" id="kdfSave">' +
            (d ? '수정 내용 저장' : '문서 등록') + '</button>' +
        '</div>' +
        '<p class="kdf__note">' + (used ? ('이 문서에 이미 ' + fmtBytes(used) + ' 가 있습니다 · ') : '') +
          '등록·수정은 관리자(마스터·직원) 모두, 삭제는 대표자 마스터만 할 수 있습니다.</p>' +
      '</form>';

    $('#kdfCam').addEventListener('change', function () { addFiles(this.files, 'cam'); this.value = ''; });
    $('#kdfFile').addEventListener('change', function () { addFiles(this.files, 'file'); this.value = ''; });
    $('#kdfForm').addEventListener('submit', function (e) { e.preventDefault(); saveForm(); });
    var drop = $('#kdfDrop');
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); });
    });
    drop.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) addFiles(e.dataTransfer.files, 'drop');
    });
    renderPending();
  }

  function showErr(msg) {
    var el = $('#kdfErr');
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('on', !!msg);
  }

  /* ---------------- 사진 줄이기 (긴 변 1400 · JPEG 0.78) ---------------- */
  function readAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onerror = function () { reject(new Error('read')); };
      r.onload = function () { resolve(String(r.result || '')); };
      r.readAsDataURL(file);
    });
  }
  function b64Of(dataUrl) { return String(dataUrl || '').split(',')[1] || ''; }

  function shrinkImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var done = function (out) { URL.revokeObjectURL(url); resolve(out); };
      var fail = function (e) { URL.revokeObjectURL(url); reject(e); };
      function paint(img, w0, h0) {
        try {
          var MAX = 1400;
          var scale = Math.min(1, MAX / Math.max(w0, h0));
          var w = Math.max(1, Math.round(w0 * scale));
          var h = Math.max(1, Math.round(h0 * scale));
          var cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          var q = 0.78;
          var data = cv.toDataURL('image/jpeg', q);
          while (data.length > 1500000 && q > 0.5) {
            q -= 0.08;
            data = cv.toDataURL('image/jpeg', q);
          }
          var b64 = b64Of(data);
          done({ data: b64, mime: 'image/jpeg', w: w, h: h, bytes: b64Bytes(b64), shrunk: scale < 1 });
        } catch (e) { fail(e); }
      }
      function viaImg() {
        var img = new Image();
        img.onerror = function () { fail(new Error('decode')); };
        img.onload = function () { paint(img, img.naturalWidth || img.width, img.naturalHeight || img.height); };
        img.src = url;
      }
      if (window.createImageBitmap) {
        window.createImageBitmap(file, { imageOrientation: 'from-image' })
          .then(function (bmp) { paint(bmp, bmp.width, bmp.height); })
          .catch(function () { viaImg(); });
      } else { viaImg(); }
    });
  }

  function fkindOf(name, mime) {
    var ext = extOf(name);
    if (String(mime || '').indexOf('image/') === 0) return 'image';
    if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'heic', 'heif', 'avif'].indexOf(ext) >= 0) return 'image';
    if (ext === 'pdf' || mime === 'application/pdf') return 'pdf';
    if (ext === 'hwpx' || ext === 'hwp') return 'hwpx';
    return 'file';
  }

  function stampName(mime) {
    var d = new Date();
    return '사진_' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '_' +
      pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds()) + '.' + (mime === 'image/jpeg' ? 'jpg' : 'png');
  }

  function addFiles(fileList, source) {
    if (!fileList || !fileList.length) return;
    showErr('');
    var arr = Array.prototype.slice.call(fileList);
    var jobs = [];
    arr.forEach(function (f) {
      var fk = fkindOf(f.name, f.type);
      var item = {
        id: 'p' + Date.now() + Math.random().toString(36).slice(2, 7),
        name: f.name || stampName(f.type), mime: f.type || '', fkind: fk,
        bytes: f.size, data: '', orig: f.size, status: 'reading', note: ''
      };
      S.pending.push(item);
      jobs.push(function () {
        if (fk === 'image') {
          return shrinkImage(f).then(function (out) {
            item.data = out.data; item.mime = out.mime; item.bytes = out.bytes;
            item.name = item.name.replace(/\.[A-Za-z0-9]{1,6}$/, '') + '.' + (out.mime === 'image/jpeg' ? 'jpg' : 'png');
            item.note = out.shrunk ? ('긴 변 ' + out.w + 'px 로 줄임') : '원본 크기 그대로';
            item.status = item.bytes > CFG.maxFile ? 'error' : 'ready';
            if (item.status === 'error') item.note = '5MB 를 넘어 올릴 수 없습니다';
          }).catch(function () {
            /* 브라우저가 읽지 못하는 사진(예: 아이폰 HEIC)은 원본 그대로 올립니다 */
            return readAsDataUrl(f).then(function (du) {
              item.data = b64Of(du); item.bytes = b64Bytes(item.data);
              item.status = item.bytes > CFG.maxFile ? 'error' : 'ready';
              item.note = item.status === 'error' ? '5MB 를 넘어 올릴 수 없습니다' : '줄이지 못해 원본 그대로 (미리보기 제한)';
            }).catch(function () { item.status = 'error'; item.note = '사진을 읽지 못했습니다'; });
          });
        }
        return readAsDataUrl(f).then(function (du) {
          item.data = b64Of(du); item.bytes = b64Bytes(item.data);
          item.status = item.bytes > CFG.maxFile ? 'error' : 'ready';
          item.note = item.status === 'error' ? '5MB 를 넘어 올릴 수 없습니다' : '';
        }).catch(function () { item.status = 'error'; item.note = '파일을 읽지 못했습니다'; });
      });
    });
    renderPending();
    (function run(i) {
      if (i >= jobs.length) { renderPending(); checkTotal(); return; }
      jobs[i]().then(function () { renderPending(); run(i + 1); });
    })(0);
    void source;
  }

  function checkTotal() {
    var used = S.exFiles.reduce(function (a, f) { return a + Number(f.bytes || 0); }, 0);
    var add = S.pending.filter(function (p) { return p.status !== 'error'; })
      .reduce(function (a, p) { return a + Number(p.bytes || 0); }, 0);
    if (used + add > CFG.maxDoc) {
      showErr('한 문서의 첨부는 모두 합쳐 40MB 까지입니다 — 지금 ' + fmtBytes(used + add) + ' 입니다. 문서를 나눠 등록해 주세요.');
      return false;
    }
    return true;
  }

  function renderPending() {
    var host = $('#kdfPend');
    if (!host) return;
    var rows = [];
    S.exFiles.forEach(function (f) {
      rows.push('<li class="kdf__pendRow is-done">' +
        '<span class="kdf__pendIco" aria-hidden="true">✓</span>' +
        '<span class="kdf__pendT">' + esc(f.filename) + '<i>이미 저장됨 · ' + fmtBytes(f.bytes) + '</i></span>' +
        (masterNow() ? '<button type="button" class="kdf__mini kdf__mini--del" data-act="delFile" data-fid="' + esc(f.id) + '">지우기</button>' : '') +
      '</li>');
    });
    S.pending.forEach(function (p) {
      var ico = p.status === 'error' ? '⚠️' : (p.status === 'reading' ? '…' : '📎');
      var note = p.status === 'reading' ? '줄이는 중…' :
        (p.orig && p.orig !== p.bytes ? ('원본 ' + fmtBytes(p.orig) + ' → ' + fmtBytes(p.bytes) + (p.note ? ' · ' + p.note : '')) : (p.note || fmtBytes(p.bytes)));
      rows.push('<li class="kdf__pendRow' + (p.status === 'error' ? ' is-bad' : '') + '">' +
        '<span class="kdf__pendIco" aria-hidden="true">' + ico + '</span>' +
        '<span class="kdf__pendT">' + esc(p.name) + '<i>' + esc(note) + '</i></span>' +
        '<button type="button" class="kdf__mini" data-act="unpend" data-pid="' + esc(p.id) + '">빼기</button>' +
      '</li>');
    });
    var okCount = S.pending.filter(function (p) { return p.status !== 'error'; }).length;
    var total = S.pending.filter(function (p) { return p.status !== 'error'; })
      .reduce(function (a, p) { return a + Number(p.bytes || 0); }, 0);
    host.innerHTML = rows.length ? ('<ul class="kdf__pendList">' + rows.join('') + '</ul>' +
      '<p class="kdf__pendSum">올릴 파일 <b>' + okCount + '개</b> · <b>' + fmtBytes(total) + '</b></p>') : '';
  }

  function saveForm() {
    if (S.busy) return;
    var date = ($('#kdfDate') || {}).value || '';
    var title = ($('#kdfTitleIn') || {}).value || '';
    var memo = ($('#kdfMemo') || {}).value || '';
    var kind = '';
    $$('#kdfFormBody .kdf__kind').forEach(function (b) { if (b.classList.contains('on')) kind = b.getAttribute('data-kind'); });

    if (!date) { showErr('① 날짜를 골라 주세요.'); return; }
    if (!kind) { showErr('② 구분을 골라 주세요.'); return; }
    if (!String(title).trim()) { showErr('③ 제목을 적어 주세요 — 예) 2027년 제1차 정기이사회 회의록'); return; }
    if (S.pending.some(function (p) { return p.status === 'reading'; })) { showErr('사진을 줄이는 중입니다 — 잠시만 기다려 주세요.'); return; }
    if (!checkTotal()) return;

    var ready = S.pending.filter(function (p) { return p.status === 'ready'; });
    var hasAny = ready.length || S.exFiles.length;
    if (!hasAny) {
      askConfirm('첨부 없이 저장할까요?', '사진·PDF 를 올리지 않고 문서 정보만 저장합니다.<br>나중에 [수정]에서 사진을 올릴 수 있습니다.', '그대로 저장', function () {
        doSave(date, kind, title, memo, []);
      });
      return;
    }
    doSave(date, kind, title, memo, ready);
  }

  function doSave(date, kind, title, memo, ready) {
    showErr('');
    S.busy = true;
    var btn = $('#kdfSave');
    if (btn) { btn.disabled = true; btn.textContent = '저장 중…'; }

    call('kppgf_docs_upsert', {
      p_pw: secret(), p_id: S.edit ? S.edit.id : null,
      p_doc_date: date, p_kind: kind, p_title: String(title).trim(), p_memo: memo
    }, 25000).then(function (r) {
      if (!r.ok) throw r;
      var id = r.id;
      var done = 0, failed = 0;
      function finish() {
        hideProg();
        S.busy = false;
        if (btn) { btn.disabled = false; btn.textContent = S.edit ? '수정 내용 저장' : '문서 등록'; }
        if (failed) toast('첨부 ' + failed + '개를 올리지 못했습니다', '문서는 저장되었습니다 — [수정]에서 남은 사진을 다시 올려 주세요');
        else toast(S.edit ? '문서를 저장했습니다' : '문서를 등록했습니다', done ? ('첨부 ' + done + '개까지 올렸습니다') : '');
        S.cache = {}; S.failed = {};
        closeForm();
        renderMain(true).then(function () { if (id) openView(id); });
      }
      function next() {
        if (done + failed >= ready.length) return finish();
        var p = ready[done + failed];
        showProg('첨부 올리는 중… ' + (done + failed + 1) + ' / ' + ready.length + ' · ' + p.name, (done + failed) / ready.length);
        return call('kppgf_docs_file_add', {
          p_pw: secret(), p_doc_id: id, p_filename: p.name,
          p_mime: p.mime || 'application/octet-stream', p_fkind: p.fkind,
          p_bytes: p.bytes, p_data: p.data
        }, 90000).then(function (fr) {
          if (fr.ok) { done++; S.pending = S.pending.filter(function (x) { return x.id !== p.id; }); }
          else failed++;
          renderPending();
          return next();
        });
      }
      return next();
    }).catch(function (e) {
      hideProg();
      S.busy = false;
      if (btn) { btn.disabled = false; btn.textContent = S.edit ? '수정 내용 저장' : '문서 등록'; }
      showErr(errText(e));
    });
  }

  function closeForm() {
    var p = $('#kdfFormPanel');
    if (!p) return;
    p.classList.remove('on');
    p.setAttribute('aria-hidden', 'true');
    lockBody(false);
    S.pending = [];
    S.exFiles = [];
    S.edit = null;
  }

  /* 진행 표시 */
  function showProg(msg, ratio) {
    var bar = $('#kdfProg');
    if (!bar) return;
    bar.hidden = false;
    bar.querySelector('span').textContent = msg;
    var i = bar.querySelector('i');
    if (i) i.style.width = Math.round(Math.max(0.04, Math.min(1, ratio || 0)) * 100) + '%';
    S.prog = msg;
  }
  function hideProg() {
    var bar = $('#kdfProg');
    if (bar) { bar.hidden = true; bar.querySelector('span').textContent = ''; }
    S.prog = null;
  }

  /* ---------------- 내려받기 ---------------- */
  function ensureZip() {
    if (window.JSZip) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('zip')); };
      document.head.appendChild(s);
    });
  }
  function saveBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 2000);
  }
  function fileStamp() {
    var d = new Date();
    return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '_' + pad2(d.getHours()) + pad2(d.getMinutes());
  }
  function folderOf(d) { return safeName(String(d.doc_date) + '_' + kindLabel(d.kind) + '_' + d.title); }
  function bytesToBlob(b64, mime) {
    var bin = atob(b64 || '');
    var u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([u8], { type: mime || 'application/octet-stream' });
  }
  function fetchFile(fileId) {
    return call('kppgf_docs_file', { p_pw: secret(), p_file_id: fileId }, 90000);
  }

  function saveFileDirect(fileId) {
    return fetchFile(fileId).then(function (r) {
      if (!r.ok) { toast('내려받지 못했습니다', errText(r)); return; }
      saveBlob(bytesToBlob(r.data, r.mime), r.filename || '첨부파일');
      toast('내려받았습니다', r.filename || '');
    });
  }

  function openFileInTab(fileId) {
    return fetchFile(fileId).then(function (r) {
      if (!r.ok) { toast('열지 못했습니다', errText(r)); return; }
      var url = URL.createObjectURL(bytesToBlob(r.data, r.mime || 'application/pdf'));
      window.open(url, '_blank', 'noopener');
      setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
    });
  }

  function downloadDoc(docOrId) {
    var d = typeof docOrId === 'string' ? docById(docOrId) : docOrId;
    if (!d) return;
    var files = (d.files || []).slice();
    if (!files.length) { toast('첨부 파일이 없습니다', '이 문서에는 사진·파일이 붙어 있지 않습니다'); return; }
    if (files.length === 1) { saveFileDirect(files[0].id); return; }
    ensureZip().then(function () {
      var zip = new JSZip();
      var folder = folderOf(d);
      var i = 0;
      function next() {
        if (i >= files.length) return finish();
        var f = files[i];
        showProg('이 문서를 ZIP 으로 담는 중… (' + (i + 1) + ' / ' + files.length + ')', i / files.length);
        return fetchFile(f.id).then(function (r) {
          if (r.ok) zip.file(folder + '/' + safeName(f.filename), r.data, { base64: true });
          i++;
          return next();
        });
      }
      function finish() {
        zip.file(folder + '/문서정보.txt', '\ufeff' + [
          '제목: ' + d.title, '날짜: ' + d.doc_date, '구분: ' + kindLabel(d.kind),
          '메모: ' + (d.memo || ''), '첨부: ' + files.length + '개', '등록: ' + (d.created_by_name || '관리자')
        ].join('\r\n'));
        return zip.generateAsync({ type: 'blob', compression: 'STORE' }).then(function (blob) {
          hideProg();
          var name = folder + '.zip';
          saveBlob(blob, name);
          toast('ZIP 파일을 내려받았습니다', name + ' · ' + files.length + '개');
        });
      }
      return next();
    }).catch(function () {
      hideProg();
      toast('ZIP 기능을 불러오지 못했습니다', '인터넷 연결을 확인한 뒤 다시 시도해 주세요');
    });
  }

  function downloadAll() {
    var list = filtered().filter(function (d) { return !d.is_deleted; });
    if (!list.length) { toast('내려받을 문서가 없습니다', '검색 조건을 바꿔 보세요'); return; }
    var total = list.reduce(function (a, d) { return a + Number(d.file_count || 0); }, 0);
    if (!total) { toast('첨부가 있는 문서가 없습니다', '문서 정보만 있습니다'); return; }
    askConfirm('한꺼번에 내려받기',
      '지금 화면의 문서 <b>' + num(list.length) + '건</b> · 첨부 <b>' + num(total) + '개</b>를<br>' +
      '문서마다 <b>날짜_구분_제목</b> 폴더로 나누어 ZIP 파일 1개로 묶어 받습니다.<br>' +
      '<span class="kdf__sub2">첨부가 많으면 1~2분 걸릴 수 있습니다.</span>',
      'ZIP 받기', function () {
        ensureZip().then(function () {
          var zip = new JSZip();
          var idx = [['날짜', '구분', '제목', '메모', '첨부 수', '첨부 파일', '등록자', '등록일']];
          var di = 0, fi = 0, doneFiles = 0;
          function nextDoc() {
            if (di >= list.length) return finish();
            var d = list[di];
            var files = (d.files || []).slice();
            var folder = folderOf(d);
            var names = [];
            function nextFile() {
              if (fi >= files.length) {
                idx.push([d.doc_date, kindLabel(d.kind), d.title, d.memo || '', files.length, names.join(' / '),
                          d.created_by_name || '', String(d.created_at || '').slice(0, 10)]);
                di++; fi = 0;
                return nextDoc();
              }
              var f = files[fi];
              showProg('문서 ' + (di + 1) + ' / ' + list.length + ' · 첨부 ' + (doneFiles + 1) + ' / ' + total + ' …',
                       doneFiles / Math.max(1, total));
              return fetchFile(f.id).then(function (r) {
                if (r.ok) {
                  var nm = safeName(f.filename);
                  zip.file(folder + '/' + nm, r.data, { base64: true });
                  names.push(nm);
                }
                doneFiles++; fi++;
                return nextFile();
              });
            }
            return nextFile();
          }
          function finish() {
            zip.file('문서목록.csv', '\ufeff' + idx.map(function (r) {
              return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
            }).join('\r\n'));
            return zip.generateAsync({ type: 'blob', compression: 'STORE' }).then(function (blob) {
              hideProg();
              var name = 'KPPGF_회의록문서함_' + fileStamp() + '.zip';
              saveBlob(blob, name);
              toast('한꺼번에 내려받았습니다', name + ' · 문서 ' + list.length + '건 · 첨부 ' + doneFiles + '개');
            });
          }
          return nextDoc();
        }).catch(function () {
          hideProg();
          toast('ZIP 기능을 불러오지 못했습니다', '인터넷 연결을 확인한 뒤 다시 시도해 주세요');
        });
      });
  }

  /* ---------------- 확인 창 ---------------- */
  var confirmOk = null;
  function askConfirm(title, html, okLabel, onOk, tone) {
    var body = $('#kdfConfirmBody');
    if (!body) return;
    confirmOk = onOk;
    body.innerHTML =
      '<b class="kdf__confirmT" id="kdfConfirmTitle">' + esc(title) + '</b>' +
      '<p class="kdf__confirmB">' + html + '</p>' +
      '<div class="kdf__confirmActs">' +
        '<button type="button" class="kdf__btn" data-act="confirmNo">취소</button>' +
        '<button type="button" class="kdf__btn ' + (tone === 'del' ? 'kdf__btn--del' : 'kdf__btn--main') + '" data-act="confirmYes">' + esc(okLabel) + '</button>' +
      '</div>';
    openPanel('kdfConfirm');
  }
  function closeConfirm() {
    closePanel('kdfConfirm');
    confirmOk = null;
  }

  /* ---------------- 삭제 · 복구 · 이력 ---------------- */
  function deleteDoc(id) {
    var d = docById(id);
    if (!d) return;
    if (!masterNow()) { toast('삭제는 대표자 마스터만 할 수 있습니다', '직원용 실무는 등록·수정·열람까지입니다'); return; }
    askConfirm('문서를 삭제할까요?',
      '<b>' + esc(d.title) + '</b><br>' + esc(dateKo(d.doc_date)) + ' · ' + esc(kindLabel(d.kind)) + '<br>' +
      '삭제해도 스캔 원본은 남고, <b>대표자 마스터는 [🗑 삭제한 문서]에서 되살릴 수 있습니다.</b>',
      '삭제', function () {
        call('kppgf_docs_delete', { p_pw: secret(), p_id: id }, 25000).then(function (r) {
          if (!r.ok) { toast('삭제하지 못했습니다', errText(r)); return; }
          toast('문서를 삭제했습니다', '대표자 마스터는 [🗑 삭제한 문서]에서 되살릴 수 있습니다');
          closePanel('kdfViewPanel');
          renderMain(true);
        });
      }, 'del');
  }

  function restoreDoc(id) {
    call('kppgf_docs_restore', { p_pw: secret(), p_id: id }, 25000).then(function (r) {
      if (!r.ok) { toast('되살리지 못했습니다', errText(r)); return; }
      toast('문서를 되살렸습니다', '');
      closePanel('kdfViewPanel');
      renderMain(true);
    });
  }

  function removeFile(fileId) {
    askConfirm('첨부 파일을 지울까요?', '지운 파일은 되돌릴 수 없습니다. 문서와 다른 첨부는 그대로 남습니다.', '지우기', function () {
      call('kppgf_docs_file_remove', { p_pw: secret(), p_file_id: fileId }, 25000).then(function (r) {
        if (!r.ok) { toast('지우지 못했습니다', errText(r)); return; }
        toast('첨부 파일을 지웠습니다', '');
        delete S.cache[fileId];
        S.exFiles = S.exFiles.filter(function (f) { return f.id !== fileId; });
        var vid = S.view ? S.view.id : '';
        renderMain(true).then(function () {
          if (vid && $('#kdfViewPanel').classList.contains('on')) {
            var nd = docById(vid);
            if (nd) {
              S.view = nd;
              S.viewFiles = nd.files || [];
              if (S.viewIdx >= S.viewFiles.length) S.viewIdx = 0;
              renderView();
            } else closePanel('kdfViewPanel');
          }
        });
        if ($('#kdfFormPanel').classList.contains('on')) renderPending();
      });
    }, 'del');
  }

  function openAudit(id) {
    var d = docById(id);
    call('kppgf_docs_audit', { p_pw: secret(), p_doc_id: id, p_limit: 60 }, 25000).then(function (r) {
      var body = $('#kdfHistBody');
      $('#kdfHistTitle').textContent = '🕘 변경 이력 · ' + (d ? d.title : '');
      if (!r.ok) { body.innerHTML = '<div class="kdf__empty">' + esc(errText(r)) + '</div>'; openPanel('kdfHistPanel'); return; }
      var logs = r.logs || [];
      body.innerHTML = logs.length ? '<ul class="kdf__tl">' + logs.map(function (l) {
        var det = l.detail || {};
        var extra = '';
        if (l.action === 'file_add' || l.action === 'file_remove') extra = (det.filename || '') + (det.bytes ? ' · ' + fmtBytes(det.bytes) : '');
        else if (l.action === 'delete') extra = '첨부 ' + (det.files || 0) + '개 함께 삭제 표시';
        else if (l.action === 'update') extra = '제목·날짜·구분·메모 수정';
        return '<li><span class="kdf__tlDot" aria-hidden="true"></span>' +
          '<b>' + esc(ACT_LABEL[l.action] || l.action) + '</b>' +
          '<span class="kdf__tlWhen">' + esc(String(l.created_at || '').replace('T', ' ').slice(0, 16)) + ' · ' + esc(l.actor_name || '') + '</span>' +
          (extra ? '<span class="kdf__tlX">' + esc(extra) + '</span>' : '') +
        '</li>';
      }).join('') + '</ul>' : '<div class="kdf__empty">기록이 없습니다.</div>';
      openPanel('kdfHistPanel');
    });
  }

  /* ---------------- 이벤트 라우터 ---------------- */
  function onAct(act, el) {
    if (act === 'kind') {
      S.kind = el.getAttribute('data-kind') || '';
      $$('#kdfBody .kdf__tab').forEach(function (b) {
        var on = (b.getAttribute('data-kind') || '') === S.kind;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderList();
      return;
    }
    if (act === 'new') { openForm(null); return; }
    if (act === 'view') { openView(el.getAttribute('data-id')); return; }
    if (act === 'edit') {
      var d0 = docById(el.getAttribute('data-id'));
      if (d0) openForm(d0);
      return;
    }
    if (act === 'del') { deleteDoc(el.getAttribute('data-id')); return; }
    if (act === 'restore') { restoreDoc(el.getAttribute('data-id')); return; }
    if (act === 'hist') { openAudit(el.getAttribute('data-id')); return; }
    if (act === 'trash') {
      S.showDeleted = !S.showDeleted;
      if (S.showDeleted) S.kind = '';
      renderMain(true);
      return;
    }
    if (act === 'zipAll') { downloadAll(); return; }
    if (act === 'dl') { downloadDoc(el.getAttribute('data-id')); return; }
    if (act === 'dlDoc') { downloadDoc(el.getAttribute('data-id')); return; }
    if (act === 'dlFile') { saveFileDirect(el.getAttribute('data-fid')); return; }
    if (act === 'openFile') { openFileInTab(el.getAttribute('data-fid')); return; }
    if (act === 'delFile') { removeFile(el.getAttribute('data-fid')); return; }
    if (act === 'idx') {
      var i = Number(el.getAttribute('data-idx')) || 0;
      if (i === S.viewIdx) return;
      S.viewIdx = i;
      renderView();
      return;
    }
    if (act === 'setkind') {
      $$('#kdfFormBody .kdf__kind').forEach(function (b) {
        var on = b === el;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      return;
    }
    if (act === 'pickCam') { $('#kdfCam').click(); return; }
    if (act === 'pickFile') { $('#kdfFile').click(); return; }
    if (act === 'unpend') {
      var pid = el.getAttribute('data-pid');
      S.pending = S.pending.filter(function (p) { return p.id !== pid; });
      renderPending();
      return;
    }
    if (act === 'cancel') { closeForm(); return; }
    if (act === 'confirmYes') { var fn = confirmOk; closeConfirm(); if (fn) fn(); return; }
    if (act === 'confirmNo') { closeConfirm(); return; }
  }

  /* ---------------- PC 붙여넣기 (Ctrl+V) ---------------- */
  function wirePaste() {
    document.addEventListener('paste', function (e) {
      var form = $('#kdfFormPanel');
      if (!form || !form.classList.contains('on')) return;
      var cd = e.clipboardData;
      if (!cd) return;
      var files = [];
      if (cd.items && cd.items.length) {
        for (var i = 0; i < cd.items.length; i++) {
          var it = cd.items[i];
          if (it.kind === 'file' && it.type && it.type.indexOf('image/') === 0) {
            var f = it.getAsFile();
            if (f) files.push(f);
          }
        }
      }
      if (!files.length && cd.files && cd.files.length) {
        for (var j = 0; j < cd.files.length; j++) files.push(cd.files[j]);
      }
      if (!files.length) return;
      e.preventDefault();
      addFiles(files, 'paste');
      toast('붙여넣은 사진 ' + files.length + '장을 담았습니다', '긴 변 1400px 로 줄여 보관합니다');
    });
  }

  /* ---------------- 관리자 세션 변화 ---------------- */
  function onAdminChanged() {
    if (!S.open) return;
    if (!CFG.isAdmin() || !secret()) { closeDocs(true); return; }
    var role = CFG.isMaster() ? 'master' : 'staff';
    if (role !== S.role) {
      S.role = role;
      paintRole();
      renderMain(true);
    }
  }

  window.KppgfDocs = {
    open: openDocs,
    close: closeDocs,
    config: CFG,
    state: function () {
      return {
        open: S.open, role: S.role, docs: S.docs.length, filtered: filtered().length,
        pending: S.pending.length, busy: S.busy, view: S.view ? S.view.id : ''
      };
    }
  };

  function wire() {
    var btn = document.getElementById('admDocs');
    if (btn && !btn.__kdfWired) {
      btn.__kdfWired = true;
      btn.addEventListener('click', function (e) { e.preventDefault(); openDocs(); });
    }
  }
  try { document.addEventListener(CFG.adminEvent, onAdminChanged); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
  setTimeout(wire, 1200);
})();
