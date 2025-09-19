import { spring } from './client';

type ApiRes<T> = { status: 'OK' | 'ERROR'; message: string; data: T };

// 마이페이지/사용자 정보 조회 / GET요청
// /api/users/me
export type UserDataWire = {
  user_id: number;
  name: string;
  email: string;
  balance: number;
  created_at: string;
};

// 마이페이지/찔러보기한 기프티콘 조회 / GET요청
// /api/user/fork
export type Fork = {
  id: number;
  image_url: string;
  brand: string;
  title: string;
  expires_at: string;
};

// 마이페이지/사용자 정보 조회 / GET요청
// /api/users/me
export async function fetchUserData(): Promise<UserDataWire> {
  const res = await spring.get<ApiRes<UserDataWire>>(`/api/users/me`);
  if (res.data.status !== 'OK') throw new Error(res.data.message);
  return res.data.data;
}

// 마이페이지/사용자 로그아웃 / POST요청
// /api/auth/logout
export async function logoutUser(): Promise<object> {
  const res = await spring.post<ApiRes<object>>('/api/auth/logout');
  if (res.data.status !== 'OK') throw new Error(res.data.message);
  return res.data.data;
}

// 마이페이지/사용자 탈퇴 / DELETE요청
// /api/auth/account
export async function deleteUser(): Promise<object> {
  const res = await spring.delete<ApiRes<object>>('/api/auth/account');
  if (res.data.status !== 'OK') throw new Error(res.data.message);
  return res.data.data;
}

// 마이페이지/찔러보기한 기프티콘 조회 / GET요청
// /api/user/fork
export async function fetchFork(): Promise<Fork[]> {
  const res = await spring.get<ApiRes<Fork[]>>('/api/user/fork');
  if (!res.data || !('success' in res.data) || !res.data.success) {
    throw new Error(
      (res.data as { message?: string })?.message ??
        'fetchFavoriteGifticons failed',
    );
  }
  return res.data.data;
}
