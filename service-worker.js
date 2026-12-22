// 오늘의 계기판 — 최소 서비스워커
// 목적: 앱 설치(installability)를 위한 최소 요건 충족 + 오프라인일 때만 캐시로 대체.
// 온라인이면 항상 네트워크 최신본을 우선한다 (캐시 때문에 갱신이 늦게 보이는 문제를 피하기 위함).

// 앱 버전(MAJOR.MINOR.PATCH)은 assets/js/version.js 한 곳에 있다. 버전을 올리면 이 파일이 가져오는 스크립트가
// 바뀌므로 브라우저가 새 서비스워커를 설치하고, 캐시 이름도 바뀌어 오프라인 사본이 그 버전으로 새로 채워진다.
importScripts("./assets/js/version.js");
const CACHE_NAME = "daily-dashboard-shell-" + APP_VERSION;
const SHELL_URL = "./daily-dashboard.html";
// 본문이 외부 파일로 나뉘어 있어(CSP에서 인라인을 쓰지 않기 위해) 화면을 그리는 데 필요한 파일을 함께 보관한다.
// 이 목록에 없는 같은 출처의 assets/js·assets/css 파일도 아래 fetch에서 받는 대로 캐시된다.
const SHELL_ASSETS = [
  SHELL_URL,
  "./assets/css/app.css",
  "./assets/js/sw-register.js",
  "./assets/js/i18n-en.js",
  "./assets/js/version.js",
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

// 이 앱의 캐시만 지운다(2026-12-18) — GitHub Pages는 같은 사용자의 다른 저장소 페이지와 출처(origin)를 함께 쓰므로,
// 예전처럼 '현재 두 캐시 말고 전부' 지우면 같은 출처의 다른 앱 캐시까지 지워졌다.
const OWN_PREFIXES = ["daily-dashboard-shell-", "daily-dashboard-fonts-"];
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => OWN_PREFIXES.some((p) => k.startsWith(p)) && k !== CACHE_NAME && k !== FONT_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// 대시보드를 여는 주소 세 가지(루트·index.html·daily-dashboard.html) — 등록 범위(scope) 기준으로 계산한다.
// 예전엔 daily-dashboard.html만 오프라인 대체가 있어, 루트(/daily-dashboard/)로 들어오면 오프라인에서 연결 오류가 났다.
function shellPaths() {
  const root = new URL(self.registration.scope).pathname;          // 예: /daily-dashboard/
  return { root, index: root + "index.html", shell: root + "daily-dashboard.html" };
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const reqUrl = new URL(req.url);
  const P = shellPaths();

  // 대시보드 본문(또는 루트·index.html로 여는 탐색): 네트워크 우선, 실패하면 저장해 둔 본문.
  // 본문 캐시에는 daily-dashboard.html의 정상 응답만 넣는다(루트의 이동용 HTML·오류 응답으로 덮지 않음).
  const isShell = reqUrl.pathname === P.shell;
  const isEntry = req.mode === "navigate" && (reqUrl.pathname === P.root || reqUrl.pathname === P.index);
  if (reqUrl.origin === self.location.origin && (isShell || isEntry)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (isShell && res.ok && res.type === "basic" && !res.redirected) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(SHELL_URL, copy));
          }
          return res;
        })
        .catch(() => caches.open(CACHE_NAME).then((cache) => cache.match(SHELL_URL)))
    );
    return;
  }
  const url = reqUrl;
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
