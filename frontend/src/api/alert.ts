// src/api/alert.ts
import { spring } from './client';

type ServerEnvelope<T> = {
  status: string;
  message: string;
  data: T;
};

// ---- 서버 원본 (snake_case) ----
type ServerNotificationRaw = {
  id: number;
  title: string;
  type: string;             // e.g. "FORK_CREATED", "fork_created"
  is_read: boolean;
  created_at: string;       // ISO
  post_id: number | null;
  fork_id: number | null;
};

type PagedNotificationsRaw = {
  cursor: string | null;
  limit: number;
  notifications: ServerNotificationRaw[];
};

// ---- 프론트 내부에서 쓸 camelCase ----
export type ServerNotification = {
  id: number;
  title: string;
  type: string;            // 정규화된 UPPER_SNAKE
  isRead: boolean;
  createdAt: string;
  postId: number | null;
  forkId: number | null;
};

function camelize(n: ServerNotificationRaw): ServerNotification {
  return {
    id: n.id,
    title: n.title,
    type: normalizeType(n.type),
    isRead: n.is_read,
    createdAt: n.created_at,
    postId: n.post_id,
    forkId: n.fork_id,
  };
}

function normalizeType(t: string) {
  // "fork_created" | "FORK_CREATED" → "FORK_CREATED"
  return String(t || '').trim().toUpperCase();
}

// ---- UI에서 쓰는 Alert 모델 ----
export type Alert =
  | { kind: 'expiry'; daysLeft: number; productName?: string; id: number; isRead: boolean; createdAt: string }
  | {
      kind: 'deal';
      registPrice: number;   // (서버에서 아직 안 주면 0 폴백)
      dealPrice: number;     // (서버에서 아직 안 주면 0 폴백)
      productName?: string;
      id: number;
      isRead: boolean;
      createdAt: string;
      onAccept?: () => void;
      onReject?: () => void;
    }
  | { kind: 'status'; status: 'completed' | 'rejected'; productName?: string; id: number; isRead: boolean; createdAt: string };

// ---- 서버 → UI 매핑 (스펙 확정 버전) ----
function mapToAlert(n: ServerNotification): Alert {
  switch (n.type) {
    case 'FORK_CREATED':
      return {
        kind: 'deal',
        registPrice: 0,
        dealPrice: 0,
        productName: n.title,
        id: n.id,
        isRead: n.isRead,
        createdAt: n.createdAt,
        // forkId가 있으면 이후에 실제 API 연결
        onAccept: n.forkId ? () => respondDeal(n.forkId!, 'accept') : undefined,
        onReject: n.forkId ? () => respondDeal(n.forkId!, 'reject') : undefined,
      };
    case 'FORK_ACCEPTED':
      return { kind: 'status', status: 'completed', productName: n.title, id: n.id, isRead: n.isRead, createdAt: n.createdAt };
    case 'FORK_REJECTED':
      return { kind: 'status', status: 'rejected', productName: n.title, id: n.id, isRead: n.isRead, createdAt: n.createdAt };
    case 'ORDER_COMPLETED':
      return { kind: 'status', status: 'completed', productName: n.title, id: n.id, isRead: n.isRead, createdAt: n.createdAt };
    case 'GIFTICON_EXPIRE_SOON': {
      // daysLeft가 페이로드에 없다면 제목에서 숫자 추정 or 0
      const m = n.title?.match(/(\d+)\s*일/i);
      const daysLeft = m ? Number(m[1]) : 0;
      return { kind: 'expiry', daysLeft, productName: n.title, id: n.id, isRead: n.isRead, createdAt: n.createdAt };
    }
    default:
      // 안전 폴백
      return { kind: 'status', status: 'completed', productName: n.title, id: n.id, isRead: n.isRead, createdAt: n.createdAt };
  }
}

// ---- API들 ----

// GET /notifications  (cursor 기반)
export async function fetchNotifications(params?: {
  cursor?: string | null;
  limit?: number;
}): Promise<{ items: Alert[]; nextCursor: string | null; hasMore: boolean }> {
  const { cursor, limit = 10 } = params ?? {};
  const res = await spring.get<ServerEnvelope<PagedNotificationsRaw>>('/api/notifications', {
    params: {
      limit,
      ...(cursor ? { cursor } : {}),
      // userId는 백엔드가 토큰으로 식별하면 불필요. 강제면 여기에 추가.
    },
  });

  if (res.data.status !== 'OK') {
    throw new Error(res.data.message || 'fetchNotifications failed');
  }

  const { notifications, cursor: nextCursor } = res.data.data;

  // dev 로깅(선택)
  if (import.meta.env.DEV) {
    console.table(
      notifications.map(n => ({ id: n.id, type: n.type, title: n.title, is_read: n.is_read }))
    );
  }

  const items = notifications.map(camelize).map(mapToAlert);
  return { items, nextCursor, hasMore: nextCursor != null };
}

// GET /api/notifications/unread-count  ← Swagger: { data: { unread: number } }
export async function fetchUnreadCount(userId?: number): Promise<number> {
  const res = await spring.get<ServerEnvelope<{ unread: number }>>(
    '/api/notifications/unread-count',
    { params: userId ? { userId } : undefined },
  );
  if (res.data.status !== 'OK') throw new Error(res.data.message || 'fetchUnreadCount failed');
  return res.data.data.unread ?? 0;
}

// PATCH /api/notifications/{notificationId}/read  ← userId 필요
export async function markNotificationRead(notificationId: number, userId: number): Promise<void> {
  const res = await spring.patch<ServerEnvelope<{}>>(
    `/api/notifications/${notificationId}/read`,
    null,
    { params: { userId } }, // ← ★ 여기 중요
  );
  if (res.data.status !== 'OK') throw new Error(res.data.message || 'markNotificationRead failed');
}

// 가격 제안 수락/거절
export async function respondDeal(forkId: number, action: 'accept' | 'reject'): Promise<void> {
  const path = action === 'accept'
    ? `/api/payments/offers/${forkId}/approve`
    : `/api/payments/offers/${forkId}/reject`;

  const res = await spring.patch<ServerEnvelope<{ status: string; message: string }>>(path);

  if (res.data.status !== 'OK') {
    throw new Error(res.data.message || `offer ${action} failed`);
  }
}
