// 오늘의 계기판 — 최소 서비스워커
// 목적: 앱 설치(installability)를 위한 최소 요건 충족 + 오프라인일 때만 캐시로 대체.
// 온라인이면 항상 네트워크 최신본을 우선한다 (캐시 때문에 갱신이 늦게 보이는 문제를 피하기 위함).

const CACHE_NAME = "daily-dashboard-shell-v2";
const SHELL_URL = "./daily-dashboard.html";
// 본문이 외부 파일로 나뉘어 있어(CSP에서 인라인을 쓰지 않기 위해) 화면을 그리는 데 필요한 파일을 함께 보관한다.
// 이 목록에 없는 같은 출처의 assets/js·assets/css 파일도 아래 fetch에서 받는 대로 캐시된다.
const SHELL_ASSETS = [
  SHELL_URL,
  "./assets/css/app.css",
  "./assets/js/sw-register.js",
  "./assets/js/i18n-en.js",
  "./assets/js/app.js",
];
// 직접 호스팅하는 글꼴(assets/fonts/). woff2는 한 번 받으면 오프라인에서도 쓰도록 캐시 우선,
// fonts.css는 네트워크 우선(파일 이름이 바뀔 수 있음) + 오프라인 대체.
const FONT_CACHE = "daily-dashboard-fonts-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS.map((u) => new Request(u, { cache: "reload" }))))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME && k !== FONT_CACHE).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  // 대시보드 본문만 네트워크 우선 + 오프라인 시 캐시로 대체.
  if (req.url.includes("daily-dashboard.html")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(SHELL_URL, copy));
          return res;
        })
        .catch(() => caches.match(SHELL_URL))
    );
  }
  const url = new URL(req.url);
  // 본문 스크립트·스타일(같은 출처의 /assets/js/, /assets/css/): 대시보드 본문과 같은 방식(네트워크 우선, 오프라인이면 캐시).
  if (url.origin === self.location.origin && /\/assets\/(js|css)\/[^/]+\.(js|css)$/.test(url.pathname)) {
    // cache: "no-cache" = 매번 서버에 최신인지 확인(바뀌지 않았으면 304). 새 HTML과 이전 스크립트가 섞여 실행되는 일을 막는다.
    event.respondWith(
      fetch(req, { cache: "no-cache" })
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }
  // 글꼴 파일 (같은 출처의 /assets/fonts/ 만)
  if (url.origin === self.location.origin && url.pathname.includes("/assets/fonts/")) {
    if (url.pathname.endsWith(".woff2")) {
      event.respondWith(
        caches.open(FONT_CACHE).then((cache) =>
          cache.match(req).then((hit) => hit || fetch(req).then((res) => {
            if (res.ok) cache.put(req, res.clone());
            return res;
          }))
        )
      );
    } else {
      event.respondWith(
        fetch(req)
          .then((res) => {
            if (res.ok) { const copy = res.clone(); caches.open(FONT_CACHE).then((c) => c.put(req, copy)); }
            return res;
          })
          .catch(() => caches.match(req))
      );
    }
  }
  // 나머지 요청(API 호출 등)은 손대지 않고 그대로 통과시킨다.
});
