import { spring } from './client';

type ApiRes<T> = { success: boolean; message: string; data: T };

// 알림/장준우/알림 목록 조회 / GET요청
// /api/notifications
export type NotificationWire =
  | {
      id: string;
      kind: 'expiry';
      productName: string;
      daysLeft: number;
      imageUrl?: string;
    }
  | {
      id: string;
      kind: 'deal';
      productName: string;
      registPrice: number;
      dealPrice: number;
      imageUrl?: string;
    }
  | {
      id: string;
      kind: 'status';
      productName: string;
      status: 'completed' | 'rejected';
      imageUrl?: string;
    };

// 알림/장준우/알림 목록 조회 / GET요청
// /api/notifications
export async function fetchNotifications(): Promise<NotificationWire[]> {
  const res = await spring.get<ApiRes<unknown>>('/api/notifications');
  if (!res.data || !('success' in res.data) || !res.data.success) {
    throw new Error((res.data as any)?.message ?? 'fetchNotifications failed');
  }
  // 가벼운 신뢰(런타임 검증 없음)
  return res.data.data as NotificationWire[];
}

export async function respondDeal(id: string, action: 'accept' | 'reject') {
  await spring.post(`/api/notifications/${id}/${action}`);
}
