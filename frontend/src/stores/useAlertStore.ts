// src/stores/useNotificationStore.ts
import { create } from 'zustand';
import { fetchUnreadCount, markNotificationRead } from '@/api/alert';

function sleep(ms: number) { return new Promise(res => setTimeout(res, ms)); }

type AlertState = {
  unread: number;
  _reqId: number;
  setUnread: (n: number) => void;
  refresh: (userId: number) => Promise<void>;
  markReadAndDec: (notificationId: number, userId: number) => Promise<boolean>;
};

export const useAlertStore = create<AlertState>((set, get) => ({
  unread: 0,
  _reqId: 0,

  setUnread: (n) => set({ unread: n }),

  refresh: async (userId) => {
    if (!Number.isFinite(userId)) return; // 안전 가드
    const my = get()._reqId + 1;
    set({ _reqId: my });                 // ★ 시작할 때 고정
    const n = await fetchUnreadCount(userId);
    if (get()._reqId === my) set({ unread: n });
  },
  
  markReadAndDec: async (notificationId, userId) => {
    if (!Number.isFinite(userId)) return false;
  
    // 낙관적 감소
    set((s) => ({ unread: Math.max(0, s.unread - 1) }));

    try {
      await markNotificationRead(notificationId, userId);

      // 2) 서버 지연 흡수용 재시도 (150ms, 300ms, 600ms)
      const my = get()._reqId + 1;
      set({ _reqId: my });
      const delays = [150, 300, 600];
      let last = get().unread;
      for (let i = 0; i < delays.length; i++) {
        await sleep(delays[i]);
        const n = await fetchUnreadCount(userId);
        if (get()._reqId !== my) return true;          // 더 최신 요청이 있으면 중단
        last = n;
        // 목표는 "최소 1 줄어든 값" 확보 (낙관값과 동기화)
        // 서버가 바로 맞춰주면 즉시 탈출
        if (n <= get().unread) break;
      }
      if (get()._reqId === my) set({ unread: last });
      return true;
    } catch (e) {
      // 실패시 롤백
      set(s => ({ unread: s.unread + 1 }));
      return false;
    }
  },
}));