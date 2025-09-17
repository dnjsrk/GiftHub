import { initializeApp } from "firebase/app";
import { getMessaging, isSupported, getToken, onMessage } from "firebase/messaging";
import type { Messaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FB_API_KEY,
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FB_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FB_SENDER_ID,
  appId: import.meta.env.VITE_FB_APP_ID,
  measurementId: import.meta.env.VITE_FB_MEASUREMENT_ID
};

const app = initializeApp(firebaseConfig);

let messaging: Messaging | undefined;

export async function setupMessaging() {
  const supported = await isSupported().catch(() => false);
  if (!supported) return undefined;
  messaging = getMessaging(app);
  return messaging;
}

/** FCM Registration Token 발급 */
export async function obtainFcmToken(): Promise<string | null> {
  if (!messaging) await setupMessaging();
  if (!messaging) return null;

  try {
    // 서비스워커 명시 등록(최초 1회)
    const swReg = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    const token = await getToken(messaging, {
      vapidKey: import.meta.env.VITE_FB_VAPID_PUBLIC_KEY,
      serviceWorkerRegistration: swReg
    });
    return token ?? null;
  } catch (e) {
    console.error("FCM getToken error:", e);
    return null;
  }
}

/** 포그라운드 메시지 수신 (탭이 열려 있을 때) */
export function onForegroundMessage(cb: (payload: any) => void) {
  if (!messaging) return;
  onMessage(messaging, cb);
}

