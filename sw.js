/* AI 스토어 서비스 워커 (#4254 — PWA 「홈 화면에 설치」)
 *
 * - http/https 호스팅에서만 등록된다 (file:// 에서는 브라우저가 서비스 워커를 지원하지 않음).
 * - 앱 셸(index.html·apps.json·manifest·아이콘)을 캐시해 두었다가 오프라인일 때만 보여 준다.
 * - 평소에는 네트워크 우선(network-first)이라 index.html을 새로 올리면 바로 최신이 보인다.
 * - 게임 데이터는 서비스 워커가 건드리지 않는다.
 */
var CACHE_NAME = 'ai-store-shell-v1';
var SHELL_FILES = [
  './index.html',
  './apps.json',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(SHELL_FILES.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () { /* 한 파일 실패해도 설치는 계속 */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url;
  try { url = new URL(event.request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // 외부 요청은 손대지 않음
  event.respondWith(
    fetch(event.request).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(event.request).then(function (hit) {
        return hit || caches.match('./index.html');
      });
    })
  );
});
