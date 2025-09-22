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

/** 브라우저가 FCM(Web Push)을 지원하는지 확인 후 messaging 인스턴스 준비 */
export async function setupMessaging() {
  const supported = await isSupported().catch(() => false);
  if (!supported) return undefined;
  if (!messaging) {
    messaging = getMessaging(app);
  }
  return messaging;
}

/**
 * FCM Registration Token 발급
 * - Service Worker는 main.tsx 등에서 "한 번만" register하고,
 *   여기서는 이미 등록된 SW를 navigator.serviceWorker.ready로 받아 사용.
 */
export async function obtainFcmToken(): Promise<string | null> {
  const msg = await setupMessaging();
  if (!msg) return null;

  try {
    // 이미 등록된 SW 인스턴스 확보 (중복 register 방지)
    const swReg = await navigator.serviceWorker.ready;

    const token = await getToken(msg, {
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
export async function onForegroundMessage(cb: (payload: any) => void) {
  const msg = await setupMessaging();
  if (!msg) return;
  onMessage(msg, cb);
}