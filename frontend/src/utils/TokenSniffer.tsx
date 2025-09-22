// src/pages/TokenSniffer.tsx
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { setAccessToken } from '@/api/client';
import { setupMessaging, obtainFcmToken } from '@/firebase/firebase';
import { registerFcmToken } from '@/lib/pushRegister';

export default function TokenSniffer() {
  const { search, hash } = useLocation();
  const nav = useNavigate();
  const onceRef = useRef(false);

  useEffect(() => {
    if (onceRef.current) return;
    onceRef.current = true;

    const pick = (s: string) => {
      const p = new URLSearchParams(s);
      return (
        p.get('accessToken') ||
        p.get('token') ||
        p.get('access_token') ||
        p.get('access-token') ||
        p.get('Access-token')
      );
    };

    (async () => {
      // 1) 콜백 토큰 저장(+Axios 헤더)
      const tokenFromUrl = pick(search) || (hash ? pick(hash.slice(1)) : null);
      if (tokenFromUrl) {
        setAccessToken(tokenFromUrl);
        const url = new URL(location.href);
        url.search = '';
        url.hash = '';
        history.replaceState(null, '', url.pathname);
      }

      // 2) FCM 준비 → 권한 요청
      await setupMessaging();
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        nav('/main', { replace: true });
        return;
      }

      // 3) FCM 토큰 발급
      const fcmToken = await obtainFcmToken();
      if (!fcmToken) {
        nav('/main', { replace: true });
        return;
      }

      // 4) 서버 등록(중복은 유틸에서 막음)
      await registerFcmToken(fcmToken);

      // 5) 이동
      nav('/main', { replace: true });
    })().catch((e) => {
      console.error('[TokenSniffer] init error', e);
      nav('/main', { replace: true });
    });
  }, [search, hash, nav]);

  return null;
}
