/* KPPGF 홈페이지 서비스 워커
 *
 * 홈 화면에 추가한 앱이 오프라인·약한 신호에서도 열리도록 최소 캐시만 둡니다.
 * - 문서·이미지·스타일: 네트워크 우선 → 실패하면 캐시(마지막으로 본 화면)
 * - 그 밖의 외부 요청(Supabase API 등): 손대지 않고 그대로 통과
 * - 캐시 이름을 올리면 이전 캐시는 활성화 때 자동 삭제됩니다.
 */
const CACHE = 'kppgf-shell-v27';
const SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/js/kppgf-ledger.js',
  '/assets/js/kppgf-staff.js',
  '/assets/js/kppgf-docs.js',
  '/assets/js/qrcode-generator.js',
  '/assets/img/icon-192.png',
  '/assets/img/icon-512.png',
  '/assets/img/apple-touch-icon.png',
  '/assets/img/kppgf_seal.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        SHELL.map((url) =>
          cache.add(url).catch(() => {
            /* 파일 하나가 없어도 설치는 계속 진행 */
          })
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // Supabase·외부 API 는 그대로 통과

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => {
          if (hit) return hit;
          if (req.mode === 'navigate') return caches.match('/index.html');
          return Response.error();
        })
      )
  );
});
