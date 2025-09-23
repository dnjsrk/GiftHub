// AlertItem.tsx
import React, { useState } from 'react';
import Button from '../common/Button';
import type { Alert } from '@/api/alert'

// type Props = { alert: Alert; imageSrc?: string };
// const fmt = (n: number) => new Intl.NumberFormat('ko-KR').format(n) + '원';

const AlertItem: React.FC<{ alert: Alert, imageSrc?: string }> = ({ alert, imageSrc }) => {
  const [busy, setBusy] = useState<'accept' | 'reject' | null>(null);
  const dim = ('isRead' in alert && alert.isRead) ? 'opacity-60' : '';

  const run = (which: 'accept' | 'reject', fn?: () => Promise<void>) => async () => {
    if (!fn || busy) return;
    setBusy(which);
    try {
      await fn();
    } catch (e: any) {
      window.alert(e?.message ?? '요청 처리에 실패했습니다.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className={`flex flex-col w-full p-l gap-2 ${dim}`}>
      <div className="flex gap-2">
        <div className="h-[70px] w-[70px] rounded-full bg-amber-500 flex items-center justify-center">
          <img
            src={imageSrc}
            alt="상품이미지"
            className="h-[54px] w-[54px] object-contain"
          />
        </div>

        <div className="flex flex-col px-2 py-1.5 gap-1 justify-center">
          <p className="title-3">{alert.productName ?? '아이스 아메리카노'}</p>

          {alert.kind === 'expiry' && (
            <p className="body-2 text-3">
              상품 유효기간이{' '}
              <span className={'text-[var(--cta)] font-bold'}>
                {alert.daysLeft}일
              </span>{' '}
              남았어요 🤔
            </p>
          )}

          {alert.kind === 'deal' && (
            <p className="body-2 text-3">
              <span className="text-1 font-bold">{new Intl.NumberFormat('ko-KR').format(alert.dealPrice)}원</span>
              에 등록한 상품에{' '}
              <span className="text-[var(--cta)] font-bold">
                {new Intl.NumberFormat('ko-KR').format(alert.dealPrice)}원
              </span>{' '}
              제안 도착
            </p>
          )}

          {alert.kind === 'status' && (
            <p className="body-2 text-3">
              {alert.status === 'completed' ? (
                <>
                  성공적으로{' '}
                  <span className="text-[var(--cta)] font-bold">구매 완료</span>{' '}
                  되었어요 😊
                </>
              ) : (
                <>
                  가격 제안이{' '}
                  <span className="text-[var(--cta)] font-bold">거절</span>{' '}
                  되었어요 😭
                </>
              )}
            </p>
          )}
        </div>
      </div>

      {alert.kind === 'deal' && (
        <div className="flex justify-between gap-2">
          <Button
            variant="tertiary"
            size="m"
            className="w-[160px]"
            onClick={run('reject', alert.onReject)}
            disabled={!alert.onReject || busy !== null}
          >
            {busy === 'reject' ? '거절중…' : '거절하기'}
          </Button>
          <Button
            variant="primary"
            size="m"
            className="w-[160px]"
            onClick={run('accept', alert.onAccept)}
            disabled={!alert.onAccept || busy !== null}
          >
            {busy === 'accept' ? '수락중…' : '수락하기'}
          </Button>
        </div>
      )}
    </section>
  );
};

export default AlertItem;
