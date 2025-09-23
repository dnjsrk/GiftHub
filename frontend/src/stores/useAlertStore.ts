// src/stores/useNotificationStore.ts
import { create } from 'zustand';
import { fetchUnreadCount, markNotificationRead } from '@/api/alert';

type AlertState = {
  unread: number;
  setUnread: (n: number) => void;
  refresh: (userId?: number) => Promise<void>;
  markReadAndDec: (notificationId: number, userId: number) => Promise<void>;
};

export const useAlertStore = create<AlertState>((set) => ({
  unread: 0,
  setUnread: (n) => set({ unread: n }),
  refresh: async (userId) => {
    const n = await fetchUnreadCount(userId);
    set({ unread: n });
  },
  markReadAndDec: async (notificationId, userId) => {
    // 낙관적 감소
    set((s) => ({ unread: Math.max(0, s.unread - 1) }));
    try {
      await markNotificationRead(notificationId, userId);
    } catch (e) {
      // 실패시 롤백
      set((s) => ({ unread: s.unread + 1 }));
      throw e;
    }
  },
}));
