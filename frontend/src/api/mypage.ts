import { spring } from './client';

type ApiRes<T> = { success: boolean; message: string; data: T };

// 마이페이지/사용자 정보 조회 / GET요청
// /api/user/profile
export type UserProfile = {
  id: number;
  nickname: string;
  email: string;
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

// 마이페이지/잔여금액 조회 / GET요청
// /api/user/balance
export type UserBalance = {
  balance: number;
};

// 마이페이지/사용자 정보 조회 / GET요청
// /api/user/profile
export async function fetchUserProfile(): Promise<UserProfile> {
  const res = await spring.get<ApiRes<UserProfile>>('/api/user/profile');
  if (!res.data || !('success' in res.data) || !res.data.success) {
    throw new Error(
      (res.data as { message?: string })?.message ?? 'fetchUserProfile failed',
    );
  }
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

// 마이페이지/잔여금액 조회 / GET요청
// /api/user/balance
export async function fetchUserBalance(): Promise<UserBalance> {
  const res = await spring.get<ApiRes<UserBalance>>('/api/user/balance');
  if (!res.data || !('success' in res.data) || !res.data.success) {
    throw new Error(
      (res.data as { message?: string })?.message ?? 'fetchUserBalance failed',
    );
  }
  return res.data.data;
}

// 마이페이지/사용자 로그아웃 / POST요청
// /api/auth/logout
export async function logoutUser(): Promise<void> {
  await spring.delete('/api/auth/logout');
}

// 마이페이지/사용자 탈퇴 / DELETE요청
// /api/auth/account
export async function deleteUser(): Promise<void> {
  await spring.delete('/api/auth/account');
}
