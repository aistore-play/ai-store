/* AI 시티샵 서비스 워커 (#4254 — PWA 「홈 화면에 설치」 · #4453 v2 · #4454 v3 · 2026-12-28 v4 · 2026-12-29 v5 · v6 캐시 강제 갱신 · 2027-01-01 v7 달빛 방 · 루나 · v8 루나 v1.3.0 배포 · v9 루나 v1.4.0 배포 · v10 루나 v1.4.1 핫픽스 · v11 루나 v1.5.0 진짜 걷기 · v12 루나 v1.6.0 고스팅 제거 · v13 루나 v2.0.0 진짜 애니 영상 · v14 루나 v2.1.0 풀룸 투어 · v15 AI 배경화면 구간(📱 모바일 · 💻 PC) + luna-pc/ PC 웹 라이브 룸 · v16 루나 v2.2.0(PC↔휴대폰 연동 · 적용 해지 · PC 19.4초 영상 · 클린 폴백/재시도) · v17 루나 v2.2.1(깜빡임 완전 수정: lockCanvas↔MediaPlayer 충돌 제거 · 재시도 타이머 삭제) · v18 PC luna-pc 15초 원테이크 16:9 영상 + 실시간 경로 바 · v19 PC luna-pc 하단 경로 바 제거(15초 원테이크 16:9 유지) · v20 루나 v2.2.2 모바일 APK(versionCode 13 · 옷별 어깨 대사·목소리: 교복 별 망토 / 잠옷 / 사복 외출복) + PC v2.2.3 옷별 어깨 대사·목소리 · v21 루나 v2.2.3 모바일 APK(versionCode 14 · 교복 15초 원테이크 v5 세로 720×1280 · 배경화면 탭 목소리 옷별 구분) + PC v2.2.4 교복 v5 15초 원테이크 · v22 PC luna-pc v2.2.5 문 열고 닫기 원샷 전환(문 쪽으로 걸어가기 → luna-door-exit.mp4 → luna-empty-room.jpg + 「폰 방에 있어요」 배지 → luna-door-enter.mp4 → v5 t=0 무한 반복 · v5 독립 유지) · v23 루나 v2.2.4 모바일 APK(versionCode 15 · 네이티브 9:16 720×1280 풀스크린 v5·door-exit·door-enter·away(empty-room.jpg + 「PC 방에 있어요」 배지) · 단일 MediaPlayer reset→setSurface→setDataSource→prepareAsync 스왑 · 문 열고 닫기 원샷 상태 기계 · LunaNative requestDoorExit/requestDoorEnter/getDoorState + door_state · v2.2.1 깜빡임 수정 · v2.2.3 옷별 탭 목소리 유지))
 *
 * - http/https 호스팅에서만 등록된다 (file:// 에서는 브라우저가 서비스 워커를 지원하지 않음).
 * - 앱 셸(index.html·apps.json·manifest·아이콘)을 캐시해 두었다가 오프라인일 때만 보여 준다.
 * - 평소에는 네트워크 우선(network-first)이고, fetch 에 cache:'no-store' 를 붙여 GitHub Pages 의
 *   HTTP 캐시(max-age=600)가 막 배포된 새 index.html 을 가로막지 못하게 한다.
 * - v1 → v2 → v3: activate 에서 옛 캐시(이름이 다른 모든 캐시)를 지워 모바일 브라우저가 구버전을 물고 있지 않게 강제 갱신.
 *   (v3: #4454 상단 헤더 정적 배치 + 자동 로그인 시 게임 부팅(bootGame) 수정 반영)
 *   (v4: 2026-12-28 초원 달리기 최신화 — 마왕 성·PC/모바일 모드·겹침 방지 반영)
 *   (v5: 2026-12-29 오즈의 마법 학원 스토어 카탈로그 제외)
 *   (v6: 2026-12-29 #4455 구간 분리 — 통합·게임 모바일·게임 피시·커뮤니케이션·AI 노래·AI 소설·AI 만화·AI 웹툰·즐겨찾기·설정 + 구간별 검색 제한)
 *   (v7: 2027-01-01 달빛 방 · 루나 v1.2.0 배포 — version/*.json·downloads/*.apk 는 캐시하지 않고 항상 최신을 받음)
 *   (v8: 2027-01-01 달빛 방 · 루나 v1.3.0 배포 — 자연스러운 보행 + 배경화면 BGM/목소리)
 *   (v9: 2027-01-01 달빛 방 · 루나 v1.4.0 배포 — 배경화면 위치 상향(방·루나 아이콘 위로) + 앱 메인 기본 일러스트·적용하기 화면)
 *   (v10: 2027-01-01 달빛 방 · 루나 v1.4.1 핫픽스 — 배경화면 루나 발끝 좌표 버그 수정(발끝 0.68h 바닥·머리 0.248h))
 *   (v11: 2027-01-01 달빛 방 · 루나 v1.5.0 — 진짜 걷기·옆모습 회전 프레임 크로스페이드 애니메이션(고무 왜곡 제거))
 *   (v12: 2027-01-01 달빛 방 · 루나 v1.6.0 — 고스팅 크로스페이드 제거(하드 셀 컷) + 잠옷·사복 걷기 프레임 추가)
 *   (v13: 2027-01-01 달빛 방 · 루나 v2.0.0 — 진짜 애니 영상 라이브 배경화면 3벌(MediaPlayer → Surface, 16초 핑퐁 루프 MP4))
 *   (v14: 2027-01-01 달빛 방 · 루나 v2.1.0 — 방 전체를 도는 ~19.4초 포워드 풀룸 투어 3벌(466프레임 · 크로스 디졸브 · 바닥 페더링 · 0.6초 남색 루프 딥))
 *   (v15: 2027-01-01 AI 배경화면 구간 추가 — 커뮤니케이션 바로 옆, 📱 모바일 / 💻 PC 서브 탭 · PC 「달빛 방 · 루나 (PC)」 luna-pc/ 웹 라이브 룸 배포)
 *   (v16: 2027-01-01 달빛 방 · 루나 v2.2.0 — PC↔휴대폰 연동(연동이 되었습니다 · PC 이동 · 모바일 이동) · 적용 해지 · PC luna-pc/ 19.4초 걷기 영상 3벌 · 깨끗한 전체 프레임 폴백 + 재시도)
 *   (v17: 2027-01-01 달빛 방 · 루나 v2.2.1 — 깜빡임 완전 수정: 영상 모드에서 lockCanvas() 완전 제거(MediaPlayer 단독 Surface · prepareAsync 전 setSurface) · 0.9초→2.2초 재시도 타이머 삭제 · 새 Surface에서만 재시도)
 *   (v18: 2027-01-01 PC luna-pc v2.2.2 — 교복 1280×720·15초 원테이크 영상(무음 · 16:9 center center) 교체 + 실시간 경로 바(방문 → 창문 → 책상·책장 → 침대 · 누르면 currentTime 이동))
 *   (v19: 2027-01-01 PC luna-pc — 하단 경로 바(#pcRoute · .pc-route* · PC_ROUTE · rAF 루프 · 클릭 seek) 제거 · 교복 15초 원테이크 16:9 영상(center center)과 나머지 기능 유지)
 *   (v20: 2027-01-01 루나 v2.2.2 모바일 APK(versionCode 13) + PC luna-pc v2.2.3 — 옷별 어깨(망토) 대사·목소리: 교복=별 망토(voice-cape.mp3) · 잠옷=잠옷(voice-cape-pajama.mp3) · 사복=외출복(voice-cape-casual.mp3) · PC 교복 영상은 기존 15초 원테이크 그대로)
 *   (v21: 2027-01-01 루나 v2.2.3 모바일 APK(versionCode 14) + PC luna-pc v2.2.4 — 교복 15초 원테이크 v5 영상(PC 1280×720 center center · 모바일 720×1280 세로: 16:9 전체 장면을 20:9 안전 영역에 두고 위아래는 은은한 블러 달빛 확장 → 아래 27% #0e1226 독 영역) · 라이브 배경화면 탭 목소리 옷별 구분(교복 voice-cape.mp3 전용 / 잠옷 voice-cape-pajama.mp3 / 사복 voice-cape-casual.mp3))
 *   (v22: 2027-01-01 PC luna-pc v2.2.5 — 문 열고 닫기 원샷 전환: v5 걷기 루프(독립 유지) → 문 쪽으로 빠르게 걷기(returning_to_door) → luna-door-exit.mp4 6초 원샷(무음·비루프) → 빈 달빛 방 luna-empty-room.jpg + 「폰 방에 있어요」 알약 배지(away) → luna-door-enter.mp4 6초 원샷(entering) → v5 t=0부터 무한 반복 · 「모바일 이동」/「PC로 불러오기」는 전환 완료 후 Supabase location 확정 · 중복 탭 무시)
 *   (v23: 2027-01-01 달빛 방 · 루나 v2.2.4 모바일 APK(versionCode 15) — 네이티브 9:16 풀스크린 720×1280(v5·door-exit·door-enter·away) + 문 열고 닫기 원샷 상태 기계(home→returning_to_door→exiting→away→entering→home · 단일 MediaPlayer reset→setSurface→setDataSource→prepareAsync · 문 모드 lockCanvas 0) + LunaNative requestDoorExit/requestDoorEnter/getDoorState·door_state + v2.2.1 깜빡임 수정·v2.2.3 옷별 탭 목소리 유지)
 *   (v24: 2027-01-02 PC luna-pc v2.2.6 — 문 전환 속도 다듬기: 문 쪽으로 되돌아 걷기 playbackRate 1.25(최대 1.35 · 안전 타임아웃 15초) · 문 열고 닫기 영상(luna-door-exit.mp4 · luna-door-enter.mp4) 0.88배속(부드럽고 차분하게 · 안전 타임아웃 9.5초))
 *   (v25: 2027-01-02 루나 v2.2.5 모바일 APK(versionCode 16) + PC luna-pc v2.2.7 — 교복 v5 2.042초 이어 걷기 루프: 끝 프레임 f359와 루나 위치가 같은 f49(t=2.042)부터 이어서 다시 걷기(첫 등장·문 들어오기는 t=0 · PC loop=false + ended/timeupdate t>=14.92 → currentTime 2.042 → play · 모바일 isLooping=false + onVideoCompleted seekTo(2042ms, SEEK_CLOSEST) + start()) · 잠옷·사복 19.4초 투어 loop=true 유지 · v2.2.6 문 전환 속도 다듬기·v2.2.4 문 전환 상태 기계 유지)
 *   (v26: 2027-01-02 PC luna-pc — AI 배경화면 💻 PC 카드에 Windows .exe 설치 연결: GitHub Release luna-pc-win-v1.0.0 의 LunaRoom-Installer.bat(설치 파일 2조각 자동 합치기 · SHA-256 확인 · 자동 실행) + 「🖥️ PC 웹으로 열기」 버튼(launchUrl = PC 웹 라이브 룸 luna-pc/) · apps.json luna-room-pc downloadUrl = LunaRoom-Installer.bat · launchUrl = PC 웹 라이브 룸 공개 주소)
 *   (v27: 2027-01-02 루나 v2.2.6 모바일 APK(versionCode 17) + PC luna-pc v2.2.8 — 사복(casual) v5 15초 2.542초(f61) 이어 걷기 루프(uniform 2.042초/f49 유지 · pajama loop=true 유지) + 사복 전용 문 전환 영상 luna-door-exit-casual.mp4 · luna-door-enter-casual.mp4 · 사복 fallback-casual.jpg 갱신 · PC 16:9 1280×720/모바일 9:16 720×1280)
 *   (v28: 2027-01-02 AI 시티샵 개명 + 루나 v2.2.7 모바일 APK(versionCode 18) + PC luna-pc v2.2.9 — 랜덤 3곳 수면(침대·책상·바닥) × 옷 3벌 9종 수면 장면 · 누르면 6초 기상 영상 + 장소별 기상 목소리(voice-wakeup-bed/desk/floor) → 걷기 복귀 · 모바일 ACTION_SCREEN_OFF/재부팅 자동 수면 · 알람 시간 자동 기상 · PC 재우기/깨우기 퀵 버튼 · 표시 이름 개명(구 AI 스토어 → AI 시티샵 · URL·app_id·다운로드 경로 불변))
 *   (v29: 2027-01-02 루나 모바일 v2.2.8(versionCode 19) — 외출복 24초 시네마틱 투어(걷기→의자 앉기→달빛 창문 기대기 · 720×1280 · 560프레임 · 23.333초 · 8프레임 크로스페이드 2곳 · 0.5초 #0b0e1e 루프 페이드 · 하단 27% 독 #0b0e1e 통일) · 사복 네이티브 루프전환(2.542초 이어 걷기·사복 문 컷신 제외, 교복 v5만 2.042초+문 컷신) · 수면·기상 9종·자동 수면·알람 기상 유지 · PC luna-pc v2.2.9 그대로)
 *   (v30: 2027-01-02 Windows PC 앱 LunaRoom v1.0.1 배포 — 첫 실행은 항상 창 모드 + 상단 메뉴 막대(🌙 바탕화면 배경으로 적용 · 🚫 해지 · 🔄 새로고침 · ⚡ 그래픽 호환 모드 · ℹ️ 진단 로그 보기 · ❌ 종료) · 기존 wallpaperOnLaunch:true 는 migratedToV101 로 한 번만 해제 · 페이지 did-finish-load 후 800ms 페인트 뒤에만 WorkerW 부착(실패·시간 초과 시 창 모드+오프라인 폴백) · 0x052C (wParam=0xD, lParam=0x1) WorkerW 탐색 · 소프트웨어 그래픽 호환 모드 기본 켜짐 · resources/assets 실제 tray.ico 트레이 · debug.log 진단 로그 · GitHub Release luna-pc-win-v1.0.1 · apps.json luna-room-pc installerVersion 1.0.1 · 113.7 MB)
 *   (v31: 2027-01-02 PC luna-pc v2.2.10 — Windows 앱(LunaRoom v1.0.0·v1.0.1) 창 모드 전용 화면 아래 가운데 유리 플로팅 바(🌙 바탕화면 배경으로 적용 · ❌ 종료 · v버전 배지 · window.lunaHost 있을 때만 · 바탕화면 모드에선 숨김) · 설정 서랍 로그인 아래 「Google 계정으로 로그인 / 연동」(Supabase Google OAuth · redirect_to=luna-pc/ · #access_token/?code/?error 복귀 처리) · 로그인 유지(브라우저 저장소에 access_token·refresh_token 저장 · 만료 시 자동 refresh · 로그아웃 전까지) · 외출복(casual) 영상 = 모바일 v2.2.8 24초 시네마틱 투어(걷기→의자 앉기→달빛 창문 기대기)의 16:9 1280×720 버전 · casual loop=true 연속 재생(교복 v5 2.042초 이어 걷기·교복 문 컷신·잠옷 19.4초 투어 유지) · luna-pc/ 는 서비스 워커가 가로채지도 캐시하지도 않음)
 *   (v32: 2027-01-02 루나 모바일 v2.2.9(versionCode 20) — 「Google 계정으로 로그인 / 연동」 버튼(이메일 로그인 아래 · 기기 브라우저 → Supabase Google OAuth → lunaroom://auth/callback 딥링크 복귀 · PKCE S256 ?code= / #access_token= 양쪽 처리 · 「이메일 · Google 연동됨」) · 로그인 영구 유지(access_token·refresh_token·expires_at·provider를 SharedPreferences·WebView 저장소에 저장 · 만료 60초 전·실행·복귀·폴링·401 자동 갱신 · 네트워크/5xx 세션 유지 · 로그아웃/invalid_grant에만 해제 · 딥링크 intent-filter lunaroom://auth) · PC luna-pc v2.2.10 그대로)
 *   (v33: 2027-01-02 Windows PC 앱 LunaRoom v1.0.2 배포 — 실제 Windows 11 24H2+ debug.log에서 확인된 Progman Raised Desktop Z-order 문제 수정: SHELLDLL_DefView가 Progman의 직계 자식이면 WorkerW 자식이 아니라 SetParent(창, Progman) + WS_EX_LAYERED(alpha 255) + SetWindowPos(창, defView, 0, 0, GetClientRect(Progman) 크기, SWP_NOACTIVATE|SWP_FRAMECHANGED|SWP_SHOWWINDOW)로 아이콘(SHELLDLL_DefView) 바로 뒤 · 정적 WorkerW 앞에 배치 · 0x052C(wParam=0xD, lParam=0x1 → 0,0) 후 계층 확인 · 클래식 Windows 10/11 ≤23H2는 top-level WorkerW 자식 유지 · attach 결과에 mode·parent·progman·defview·workerw·childWorkerW·clientW/H·pw/ph·noRedirectionBitmap·spawn·placement·zorder(Progman 자식 상위 6개 cls·hwnd·vis·ours·rect) 기록 · 적용 해지 시 WS_POPUP 복원 + Progman/WorkerW RedrawWindow로 원래 바탕화면 복원 · GitHub Release luna-pc-win-v1.0.2 (LunaRoom-Setup-1.0.2-x64.exe 119,266,545 B · part1 59,633,273 + part2 59,633,272 · SHA-256 f803a434…7903) · apps.json luna-room-pc installerVersion 1.0.2 · 113.7 MB)
 *   (v34: 2027-01-02 Windows PC 앱 LunaRoom v1.0.3 배포 — 바탕화면 소리 ON 기본(wallpaperSound:true · migratedToV103 · autoplayPolicy no-user-gesture-required · setAudioMuted(false) · preload 페이지 음소거/BGM 자동 해제) · 바탕화면 클릭 → 루나 대사·목소리(wallpaper-win.js watch 클릭 감시자 40ms GetAsyncKeyState/GetCursorPos/WindowFromPoint 데스크톱 표면만 → main.js 1.2초 디바운스 → #pcVideo/.zone 합성 클릭 → .caption 자막 · 지연 로그 clicks:) · 모바일 스타일 「적용하기 / 기본 배경으로 되돌리기 (적용 해지)」(트레이·창 메뉴 상태 줄 ✓ 현재 라이브 배경화면 적용 중 · lunaHost.detachWallpaper() IPC luna:detach-wallpaper) · v1.0.2 Win11 24H2+ Progman Raised Desktop 부착 그대로 · GitHub Release luna-pc-win-v1.0.3 (LunaRoom-Setup-1.0.3-x64.exe 119,271,794 B · part1 59,635,897 + part2 59,635,897 · SHA-256 19d2e2fc…) · apps.json luna-room-pc installerVersion 1.0.3 · 113.7 MB)
 * - 게임 데이터는 서비스 워커가 건드리지 않는다.
 */
var CACHE_NAME = 'ai-store-shell-v34';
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

self.addEventListener('message', function (event) {
  try {
    if (event && event.data && event.data.type === 'SKIP_WAITING' && typeof self.skipWaiting === 'function') self.skipWaiting();
  } catch (e) {}
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url;
  try { url = new URL(event.request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // 외부 요청은 손대지 않음
  // v7: 버전 매니페스트(version/*.json)와 APK 파일(downloads/*.apk)은 서비스 워커가 캐시하지 않는다 — 항상 최신을 받는다
  if (url.pathname.indexOf('/version/') !== -1 || /\/downloads\/[^/]+\.apk$/i.test(url.pathname)) return;
  // v31: luna-pc/ (PC 라이브 룸 · index.html · 영상)는 서비스 워커가 가로채거나 캐시에 남기지 않는다 — 항상 새 파일을 받고, 옛 캐시가 luna-pc/ 를 막지 않게 한다
  if (url.pathname.indexOf('/luna-pc/') !== -1) return;
  var netReq = event.request;
  try {
    // HTTP 캐시(max-age=600)를 건너뛰고 항상 최신 파일을 받는다 (navigate 요청은 새 Request 로 만들어야 안전)
    if (event.request.mode === 'navigate') {
      netReq = new Request(event.request.url, { cache: 'no-store', credentials: 'same-origin', redirect: 'follow' });
    } else {
      netReq = new Request(event.request, { cache: 'no-store' });
    }
  } catch (e) { netReq = event.request; }
  event.respondWith(
    fetch(netReq).then(function (res) {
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
