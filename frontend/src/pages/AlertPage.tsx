import React, { useEffect, useState } from 'react';
import AlertItem from '@/components/alert/AlertItem';
import { fetchNotifications, markNotificationRead, fetchUnreadCount, type Alert } from '@/api/alert';
import { useAlertStore } from '@/stores/useAlertStore';

const AlertPage = () => {
  const [items, setItems] = useState<Alert[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const unread = useAlertStore(s => s.unread);
  const refreshUnread = useAlertStore(s => s.refresh);
  const markReadAndDec = useAlertStore(s => s.markReadAndDec);

  const load = async (first = false) => {
    if (loading) return;
    setLoading(true);
    setErr(null);
    try {
      const { items: page, nextCursor, hasMore } = await fetchNotifications({
        // userId: 필요시 주입
        cursor: first ? null : cursor,
        limit: 10,
      });
      setItems(prev => (first ? page : [...prev, ...page]));
      setCursor(nextCursor);
      setHasMore(hasMore);
    } catch (e: any) {
      setErr(e?.message ?? '알림을 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(true);
    refreshUnread();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 아이템 탭 시 읽음 처리(낙관적 + 전역 카운트 감소)
  const onItemClick = async (a: Alert) => {
    if (a.isRead) return;
    setItems(prev => prev.map(it => it.id === a.id ? { ...it, isRead: true } as Alert : it));
    try {
      await markReadAndDec(a.id);
    } catch {
      // 실패 시 롤백
      setItems(prev => prev.map(it => it.id === a.id ? { ...it, isRead: false } as Alert : it));
    }
  };

  // 수락/거절 후 목록 & 배지 새로고침
  const wrapWithReload = (a: Alert): Alert => {
    if (a.kind !== 'deal') return a;
    const wrap = (fn?: () => Promise<void>) =>
      fn ? async () => { try { await fn(); } finally { await load(true); await refreshUnread(); } } : undefined;
    return { ...a, onAccept: wrap(a.onAccept), onReject: wrap(a.onReject) };
  };

  return (
    <section className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">알림</h1>
        <span className="text-sm text-gray-600">미확인 {unread}개</span>
      </div>

      {err && <div className="text-red-500">{err}</div>}

      {items.map((a) => (
        <div key={a.id} onClick={() => onItemClick(a)}>
          <AlertItem alert={wrapWithReload(a)} />
        </div>
      ))}

      <div className="pt-2">
        {hasMore ? (
          <button
            className="w-full h-10 rounded-md border"
            onClick={() => load()}
            disabled={loading}
          >
            {loading ? '불러오는 중…' : '더 보기'}
          </button>
        ) : (
          <div className="text-center text-sm text-gray-500">더 이상 알림이 없습니다</div>
        )}
      </div>
    </section>
  );
};

export default AlertPage;
