// // // lib/token.ts
// import { issueFcmToken, dropFcmToken } from "@/firebase/firebase";
// import { registerFcmToken, removeFcmToken } from "@/lib/pushRegister";

// const KEY = "access_token";
// // const storage: Storage = sessionStorage;
// const storage: Storage = localStorage;

// export async function saveToken(raw: string) {
//   const value = raw.startsWith("Bearer") ? raw : `Bearer ${raw}`;
//   console.log("[token] save ->", value);
//   storage.setItem(KEY, value);

//   // 로그인 직후에만 FCM 토큰 발급 & 서버 등록
//   try {
//     const fcm = await issueFcmToken();
//     if (fcm) {
//       await registerFcmToken(fcm);
//       console.log("[token] FCM issued & registered:", fcm.slice(0, 12), "...");
//     }
//   } catch (e) {
//     console.warn("[token] FCM register fail:", e);
//   }

//   return value;
// }

// export function loadToken() {
//   const v = storage.getItem(KEY);
//   console.log("[token] load ->", v);
//   return v;
// }

// export async function clearToken() {
//   // 로그아웃: 서버 해제 → 클라이언트 토큰 삭제 → 액세스 토큰 제거
//   console.log("[token] clear");

//   try { await removeFcmToken(); } catch (e) { console.warn("[token] server unregister fail:", e); }
//   try { await dropFcmToken(); } catch (e) { console.warn("[token] drop FCM fail:", e); }

//   storage.removeItem(KEY);
// }

const KEY = 'access_token';
// const storage: Storage = sessionStorage;
const storage: Storage = localStorage;

export function saveToken(raw: string) {
  const value = raw.startsWith('Bearer') ? raw : `Bearer ${raw}`;
  console.log('[token] save ->', value);
  storage.setItem(KEY, value);
  return value;
}
export function loadToken() {
  const v = storage.getItem(KEY);
  console.log('[token] load ->', v);
  return v;
}
export function clearToken() {
  console.log('[token] clear');
  storage.removeItem(KEY);
}
