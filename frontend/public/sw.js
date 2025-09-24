// public/sw.js
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1) Web Share Target 수신
  if (url.pathname === '/share-target' && event.request.method === 'POST') {
    event.respondWith((async () => {
      const form = await event.request.formData();

      // 🔎 파일 찾기: 'image'가 아닐 수도 있으므로 첫 번째 File을 스캔
      let imageFile = form.get('image');
      if (!(imageFile instanceof File)) {
        for (const [, val] of form.entries()) {
          if (val instanceof File) { imageFile = val; break; }
        }
      }

      // 텍스트 합치기 (Android는 url이 text에 들어오는 경우 多)
      const title = (form.get('title') || '').toString();
      const text  = (form.get('text')  || '').toString();
      const link  = (form.get('url')   || '').toString();
      const mergedText = [title, text, link].filter(Boolean).join('\n');

      // 🗂️ 이미지 캐시에 임시 보관
      let imageId = '';
      if (imageFile instanceof File) {
        imageId = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
        const cache = await caches.open('shared-media-v1');
        await cache.put(`/__shared__/image/${imageId}`, new Response(imageFile, {
          headers: { 'content-type': imageFile.type || 'application/octet-stream' },
        }));
      }

      // /wallet로 리다이렉트(절대 URL)
      const qs = new URLSearchParams({
        open: 'regist',
        imageId,
        title,
        text: mergedText,
      }).toString();

      const target = new URL(`/wallet?${qs}`, self.location.origin).toString();
      return Response.redirect(target, 303);
    })());
    return;
  }

  // 2) 캐시에 넣어둔 공유 이미지 서빙
  if (event.request.method === 'GET' && url.pathname.startsWith('/__shared__/image/')) {
    event.respondWith((async () => {
      const cache = await caches.open('shared-media-v1');
      const hit = await cache.match(url.pathname);
      return hit || new Response('Not Found', { status: 404 });
    })());
    return;
  }
});
