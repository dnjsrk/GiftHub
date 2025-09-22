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
      console.log('[TokenSniffer] 시작');

      // 1) 콜백 토큰 저장(+Axios 헤더)
      const tokenFromUrl = pick(search) || (hash ? pick(hash.slice(1)) : null);
      console.log('[TokenSniffer] URL에서 추출한 accessToken:', tokenFromUrl);

      if (tokenFromUrl) {
        setAccessToken(tokenFromUrl);
        const url = new URL(location.href);
        url.search = '';
        url.hash = '';
        history.replaceState(null, '', url.pathname);
        console.log('[TokenSniffer] accessToken 저장 완료');
      }

      // 2) FCM 준비 → 권한 요청
      console.log('[TokenSniffer] setupMessaging 호출');
      await setupMessaging();

      console.log('[TokenSniffer] 알림 권한 요청');
      const perm = await Notification.requestPermission();
      console.log('[TokenSniffer] 알림 권한 상태:', perm);

      if (perm !== 'granted') {
        console.warn('[TokenSniffer] 알림 권한 거부됨');
        nav('/main', { replace: true });
        return;
      }

      // 3) FCM 토큰 발급
      console.log('[TokenSniffer] obtainFcmToken 호출');
      const fcmToken = await obtainFcmToken();
      console.log('[TokenSniffer] 발급받은 FCM 토큰:', fcmToken);

      if (!fcmToken) {
        console.error('[TokenSniffer] FCM 토큰 발급 실패');
        nav('/main', { replace: true });
        return;
      }

      // 4) 서버 등록(중복은 유틸에서 막음)
      console.log('[TokenSniffer] 서버에 FCM 토큰 등록 요청');
      await registerFcmToken(fcmToken);
      console.log('[TokenSniffer] 서버 등록 완료');

      // 5) 이동
      console.log('[TokenSniffer] /main으로 이동');
      nav('/main', { replace: true });
    })().catch((e) => {
      console.error('[TokenSniffer] init error', e);
      nav('/main', { replace: true });
    });
  }, [search, hash, nav]);

  return null;
}
