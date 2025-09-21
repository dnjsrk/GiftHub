// src/pages/TokenSniffer.tsx
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { setAccessToken } from '@/api/client';

export default function TokenSniffer() {
  const { search, hash } = useLocation();
  const nav = useNavigate();

  useEffect(() => {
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

    const token = pick(search) || (hash ? pick(hash.slice(1)) : null);
    if (!token) return;

    setAccessToken(token); // 저장 + axios 헤더 장착
    nav('/main', { replace: true }); // 현재 경로 유지, 쿼리만 제거
  }, [search, hash, nav]);

  return null;
}
