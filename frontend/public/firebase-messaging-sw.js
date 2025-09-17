// ====== 타입별 제목/본문 템플릿 ======
const TITLE = {
  EXPIRE_7D: "유효기간 D-7",
  EXPIRE_1D: "유효기간 D-1",
  PRICE_OFFER_IN: "가격 제안 도착",
  PRICE_OFFER_ACCEPTED: "제안이 수락됐어요",
  PRICE_OFFER_REJECTED: "제안이 거절됐어요",
  SALE_COMPLETED_SELLER: "판매 완료"
};

function bodyOf(type, d) {
  switch (type) {
    case "EXPIRE_7D":
      return `${d.itemName ?? ""} 사용기한이 7일 남았어요.`;
    case "EXPIRE_1D":
      return `${d.itemName ?? ""} 내일 만료돼요.`;
    case "PRICE_OFFER_IN":
      return `새 제안가 ${d.offerPrice ?? ""}원이 도착했어요.`;
    case "PRICE_OFFER_ACCEPTED":
      return `${d.itemName ?? ""} 제안(${d.offerPrice ?? ""}원)이 수락됐어요.`;
    case "PRICE_OFFER_REJECTED":
      return `${d.itemName ?? ""} 제안이 거절됐어요.`;
    case "SALE_COMPLETED_SELLER":
      return `${d.itemName ?? ""} 판매가 완료됐어요.`;
    default:
      return "알림이 도착했어요.";
  }
}

// ====== 백그라운드 푸시 수신 ======
self.addEventListener("push", (event) => {
  const raw = event?.data?.json?.() || {};
  const d = raw.data || {};
  const type = d.type || "PRICE_OFFER_IN";

  const title = TITLE[type] || "알림";
  const body = bodyOf(type, d);

  const options = {
    body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    data: d, // 클릭 시 열 URL 등
    tag: `${type}:${d.orderId || d.postId || ""}`, // 동일 대상 묶기
    renotify: true
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// ====== 알림 클릭 시 라우팅 ======
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification?.data?.url || "/alerts";
  event.waitUntil(clients.openWindow(url));
});
