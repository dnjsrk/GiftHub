// ===== 버전 태깅(업데이트 강제 반영용) =====
const SW_VERSION = "v3";

// ===== 설치 / 활성화 =====
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      await clients.claim();
    })()
  )
);

// ===== fetch: Share Target + 공유 이미지 서빙 =====
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // 1) Web Share Target (POST /share-target)
  if (url.pathname === "/share-target" && event.request.method === "POST") {
    event.respondWith(
      (async () => {
        const form = await event.request.formData();

        // 파일 찾기 (필드명이 image가 아닐 수도 있음 → 첫 번째 File 탐색)
        let imageFile = form.get("image");
        if (!(imageFile instanceof File)) {
          for (const [, val] of form.entries()) {
            if (val instanceof File) {
              imageFile = val;
              break;
            }
          }
        }

        // 텍스트 합치기 (title/text/url)
        const title = (form.get("title") || "").toString();
        const text = (form.get("text") || "").toString();
        const link = (form.get("url") || "").toString();
        const mergedText = [title, text, link].filter(Boolean).join("\n");

        // 이미지 캐시에 저장
        let imageId = "";
        if (imageFile instanceof File) {
          imageId = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
          const cache = await caches.open("shared-media-v1");
          await cache.put(`/__shared__/image/${imageId}`, new Response(imageFile, {
            headers: { "content-type": imageFile.type || "application/octet-stream" },
          }));
        }

        // /wallet 리다이렉트
        const qs = new URLSearchParams({
          open: "regist",
          imageId,
          title,
          text: mergedText,
          swv: SW_VERSION,
        }).toString();

        const target = new URL(`/wallet?${qs}`, self.location.origin).toString();
        return Response.redirect(target, 303);
      })()
    );
    return;
  }

  // 2) 캐시에 저장한 공유 이미지 서빙
  if (event.request.method === "GET" && url.pathname.startsWith("/__shared__/image/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open("shared-media-v1");
        const hit = await cache.match(url.pathname);
        return hit || new Response("Not Found", { status: 404 });
      })()
    );
    return;
  }
});

// ====== 타입별 제목/본문 템플릿 ======
const TITLE = {
  EXPIRE_7D: "유효기간 D-7",
  EXPIRE_1D: "유효기간 D-1",
  PRICE_OFFER_IN: "가격 제안 도착",
  PRICE_OFFER_ACCEPTED: "제안이 수락됐어요",
  PRICE_OFFER_REJECTED: "제안이 거절됐어요",
  SALE_COMPLETED_SELLER: "판매 완료",
};

function bodyOf(type, d) {
  switch (type) {
    case "EXPIRE_7D": return `${d.itemName ?? ""} 사용기한이 7일 남았어요.`;
    case "EXPIRE_1D": return `${d.itemName ?? ""} 내일 만료돼요.`;
    case "PRICE_OFFER_IN": return `새 제안가 ${d.offerPrice ?? ""}원이 도착했어요.`;
    case "PRICE_OFFER_ACCEPTED": return `${d.itemName ?? ""} 제안(${d.offerPrice ?? ""}원)이 수락됐어요.`;
    case "PRICE_OFFER_REJECTED": return `${d.itemName ?? ""} 제안이 거절됐어요.`;
    case "SALE_COMPLETED_SELLER": return `${d.itemName ?? ""} 판매가 완료됐어요.`;
    default: return "알림이 도착했어요.";
  }
}

// ====== FCM 백그라운드 푸시 수신 ======
// self.addEventListener("push", (event) => {
  
//   console.log("event 수신", event);

//   let raw = {};
//   try {
//     raw = event?.data?.json?.() || {};
//   } catch (e) {}
//   const d = raw.data || {};
//   const type = d.type || "PRICE_OFFER_IN";

//   const title = TITLE[type] || "알림";
//   const body = bodyOf(type, d);

//   const options = {
//     body,
//     icon: "/icon-192.png",
//     badge: "/icon-192.png",
//     data: d, // 클릭 시 열 URL 포함 가능
//     tag: `${type}:${d.orderId || d.postId || ""}`,
//     renotify: true,
//   };

//   event.waitUntil(self.registration.showNotification(title, options));
// });
self.addEventListener("push", (event) => {
  let raw = {};
  try {
    raw = event?.data?.json?.() || {};
  } catch (e) {
    console.warn("[SW] push: JSON parse failed:", e);
  }

  const d = raw.data ?? raw;

  //  디버그 로그
  try {
    console.log("[SW] RAW =", raw);                 // 서버가 보낸 원본 구조
    console.log("[SW] D KEYS =", Object.keys(d));   // 실제 사용하는 객체의 키들
    console.log("[SW] TYPES =", {                   // 타입/값 확인
      type: typeof d.type, offerPrice: typeof d.offerPrice,
      itemName: typeof d.itemName, url: typeof d.url,
      _offerPriceValue: d.offerPrice,
    });
  } catch (e) {}

  const type = d.type || "PRICE_OFFER_IN";

  const title = TITLE[type] || "알림";
  const body = bodyOf(type, d);

  const options = {
    body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    data: d,
    tag: `${type}:${d.orderId || d.postId || ""}`,
    renotify: true,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// ====== 알림 클릭 시 라우팅 ======
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || "/alert";

  event.waitUntil(
    (async () => {
      const allClients = await clients.matchAll({ type: "window", includeUncontrolled: true });
      const hit = allClients.find((c) => c.url.includes(self.location.origin));
      if (hit) {
        await hit.focus();
        hit.postMessage({ type: "NAVIGATE", url: targetUrl }); // SPA 라우팅 갱신용
        return;
      }
      await clients.openWindow(targetUrl);
    })()
  );
});

// // public/sw.js
// self.addEventListener('install', () => self.skipWaiting());
// self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));

// self.addEventListener('fetch', (event) => {
//   const url = new URL(event.request.url);

//   // 1) Web Share Target 수신
//   if (url.pathname === '/share-target' && event.request.method === 'POST') {
//     event.respondWith((async () => {
//       const form = await event.request.formData();

//       // 파일 찾기: 'image'가 아닐 수도 있으므로 첫 번째 File을 스캔
//       let imageFile = form.get('image');
//       if (!(imageFile instanceof File)) {
//         for (const [, val] of form.entries()) {
//           if (val instanceof File) { imageFile = val; break; }
//         }
//       }

//       // 텍스트 합치기 (Android는 url이 text에 들어오는 경우 多)
//       const title = (form.get('title') || '').toString();
//       const text  = (form.get('text')  || '').toString();
//       const link  = (form.get('url')   || '').toString();
//       const mergedText = [title, text, link].filter(Boolean).join('\n');

//       // 이미지 캐시에 임시 보관
//       let imageId = '';
//       if (imageFile instanceof File) {
//         imageId = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
//         const cache = await caches.open('shared-media-v1');
//         await cache.put(`/__shared__/image/${imageId}`, new Response(imageFile, {
//           headers: { 'content-type': imageFile.type || 'application/octet-stream' },
//         }));
//       }

//       // /wallet로 리다이렉트(절대 URL)
//       const qs = new URLSearchParams({
//         open: 'regist',
//         imageId,
//         title,
//         text: mergedText,
//       }).toString();

//       const target = new URL(`/wallet?${qs}`, self.location.origin).toString();
//       return Response.redirect(target, 303);
//     })());
//     return;
//   }

//   // 2) 캐시에 넣어둔 공유 이미지 서빙
//   if (event.request.method === 'GET' && url.pathname.startsWith('/__shared__/image/')) {
//     event.respondWith((async () => {
//       const cache = await caches.open('shared-media-v1');
//       const hit = await cache.match(url.pathname);
//       return hit || new Response('Not Found', { status: 404 });
//     })());
//     return;
//   }
// });
