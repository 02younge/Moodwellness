/* ============================================================================
 * diary-widget PWA Service Worker — 2026-12-25
 * ----------------------------------------------------------------------------
 * · push          : 서버(Edge Function `push-send` / `push-test`)가 보낸 JSON 을 OS 알림으로 표시
 *                   { title, body, url, tag, icon, badge, renotify? }
 * · notificationclick : 앱 창을 포커스(또는 새로 열기)하고 data.url 로 이동
 * · fetch         : index.html·navigation = network-first (배포 즉시 반영)
 *                   아이콘·manifest 등 정적 리소스 = cache-first
 *                   그 밖(Supabase API, briefings JSON 등)은 건드리지 않는다.
 * ========================================================================== */
'use strict';

const VERSION = 'diary-widget-pwa-v1';
const STATIC_ASSETS = [
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];
const INDEX_PATH = './index.html';

function scopeUrl(path) {
  return new URL(path, self.registration.scope).href;
}

/* ---------- install: 정적 리소스 캐싱 ---------- */
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(VERSION);
      await Promise.all(STATIC_ASSETS.map((p) => cache.add(new Request(scopeUrl(p), { cache: 'reload' })).catch(() => null)));
    } catch (_) { /* 캐시를 못 채워도 설치는 계속 */ }
    await self.skipWaiting();
  })());
});

/* ---------- activate: 옛 캐시 정리 ---------- */
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.indexOf('diary-widget-pwa-') === 0 && k !== VERSION).map((k) => caches.delete(k)));
    } catch (_) { /* 무시 */ }
    await self.clients.claim();
  })());
});

/* ---------- fetch ---------- */
async function networkFirstIndex(request) {
  const cache = await caches.open(VERSION);
  try {
    const fresh = await fetch(request, { cache: 'no-store' });
    if (fresh && fresh.ok) {
      try { await cache.put(scopeUrl(INDEX_PATH), fresh.clone()); } catch (_) { /* 무시 */ }
      return fresh;
    }
    return fresh;
  } catch (err) {
    const cached = await cache.match(scopeUrl(INDEX_PATH));
    if (cached) return cached;
    throw err;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res && res.ok) {
    try { cache.put(request, res.clone()); } catch (_) { /* 무시 */ }
  }
  return res;
}

const STATIC_RE = /^(icons\/|manifest\.webmanifest$)/;

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  let url;
  try { url = new URL(request.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return; /* Supabase 등 외부 요청은 그대로 통과 */
  let scopePath;
  try { scopePath = new URL(self.registration.scope).pathname; } catch (_) { return; }
  if (url.pathname.indexOf(scopePath) !== 0) return;
  const rel = url.pathname.slice(scopePath.length);

  if (request.mode === 'navigate' || rel === '' || rel === 'index.html') {
    event.respondWith(networkFirstIndex(request));
    return;
  }
  if (STATIC_RE.test(rel)) {
    event.respondWith(cacheFirst(request));
  }
});

/* ---------- push ---------- */
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (_) {
    try { data = { body: event.data ? event.data.text() : '' }; } catch (__) { data = {}; }
  }
  if (!data || typeof data !== 'object') data = {};
  const title = data.title || '소영 다이어리';
  const options = {
    body: data.body || '',
    icon: scopeUrl(data.icon || './icons/icon-192.png'),
    badge: scopeUrl(data.badge || './icons/icon-192.png'),
    tag: data.tag || 'diary',
    data: { url: data.url || INDEX_PATH, receivedAt: Date.now() },
  };
  if (data.renotify) options.renotify = true;
  event.waitUntil(self.registration.showNotification(title, options));
});

/* ---------- notificationclick ---------- */
self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  try { notification.close(); } catch (_) { /* 무시 */ }
  let target;
  try { target = new URL((notification.data && notification.data.url) || INDEX_PATH, self.registration.scope).href; } catch (_) { target = scopeUrl(INDEX_PATH); }
  if (new URL(target).origin !== self.location.origin) target = scopeUrl(INDEX_PATH);
  const scope = self.registration.scope;

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const mine = windows.filter((c) => typeof c.url === 'string' && c.url.indexOf(scope) === 0);
    const pick = mine.find((c) => c.focused) || mine[0];
    if (pick) {
      try {
        const focused = await pick.focus();
        const client = focused || pick;
        if (client.url !== target) {
          try { await client.navigate(target); } catch (_) { /* navigate 미지원 시 그냥 포커스 */ }
        }
        return;
      } catch (_) { /* 아래 새 창으로 */ }
    }
    try { return await self.clients.openWindow(target); } catch (_) { return null; }
  })());
});
