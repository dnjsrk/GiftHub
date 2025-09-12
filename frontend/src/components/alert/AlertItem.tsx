// AlertItem.tsx
import React from 'react';
import Button from '../common/Button';
import americano from '../../assets/item/americano.png';

type Alert =
  | { kind: 'expiry'; daysLeft: number; productName?: string }
  | {
      kind: 'deal';
      registPrice: number;
      dealPrice: number;
      productName?: string;
      onAccept?: () => void;
      onReject?: () => void;
    }
  | { kind: 'status'; status: 'completed' | 'rejected'; productName?: string };

type Props = { alert: Alert; imageSrc?: string };

const fmt = (n: number) => new Intl.NumberFormat('ko-KR').format(n) + '원';

const AlertItem: React.FC<Props> = ({ alert, imageSrc = americano }) => {
  return (
    <section className="flex flex-col w-full p-l gap-2">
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
              <span className="text-1 font-bold">{fmt(alert.registPrice)}</span>
              에 등록한 상품에{' '}
              <span className="text-[var(--cta)] font-bold">
                {fmt(alert.dealPrice)}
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
            onClick={alert.onReject}
          >
            거절하기
          </Button>
          <Button
            variant="primary"
            size="m"
            className="w-[160px]"
            onClick={alert.onAccept}
          >
            수락하기
          </Button>
        </div>
      )}
    </section>
  );
};

export default AlertItem;
