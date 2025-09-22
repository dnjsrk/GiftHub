// src/lib/pushRegister.ts
// 서버에 FCM 토큰 등록/해지 + 중복등록 방지용 로컬 캐시
const API_BASE = import.meta.env.VITE_SERVER_BASE_URL || 'http://localhost:8080';
const KEY = 'fcm_token';

export async function registerFcmToken(token: string) {
  // 중복 등록 방지(로컬 캐시)
  const prev = localStorage.getItem(KEY);
  if (prev === token) return;

  const res = await fetch(`${API_BASE}/api/fcm/tokens`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ token }),
  });

  if (!res.ok) {
    // 이미 존재(409) 등 케이스면 캐시에만 저장하고 넘어가도 됨
    console.warn('FCM register non-200:', res.status);
  }

  localStorage.setItem(KEY, token);
}

export async function removeFcmToken(token?: string) {
  const t = token ?? localStorage.getItem(KEY) ?? '';
  if (!t) return;

  const res = await fetch(`${API_BASE}/api/fcm/tokens/${encodeURIComponent(t)}`, {
    method: 'DELETE',
    credentials: 'include',
  });

  if (!res.ok) console.warn('FCM delete non-200:', res.status);
  if (!token) localStorage.removeItem(KEY);
}

export async function removeAllFcmTokens() {
  const res = await fetch(`${API_BASE}/api/fcm/tokens`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) console.warn('FCM delete-all non-200:', res.status);

  localStorage.removeItem(KEY);
}

export async function listFcmTokens(): Promise<string[]> {
  const res = await fetch(`${API_BASE}/api/fcm/tokens`, {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) return [];
  // 서버 응답 형식에 맞게 파싱 (예: { tokens: string[] })
  const data = await res.json();
  return Array.isArray(data) ? data : (data.tokens ?? []);
}
