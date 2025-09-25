import React, { useEffect, useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import Button from '../common/Button';
import { markGifticonUsed } from '@/api/wallet';
import { getBalance, upsertBalance, deduct, removeBalance } from '@/utils/balanceStore';
import { getOriginalObjectURLByGifticonId, deleteOriginalByGifticonId } from '@/lib/db';

type QuickGiftModalProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;

  // 모달이 다루는 대상 기프티콘
  gift: {
    id: number;
    title: string;
    // S3 원본이 있으면 originalImageUrl를 주고, 없으면 imageUrl만 넘겨도 됨
    imageUrl?: string;
    originalImageUrl?: string;
    face?: number;    // 금액권이면 face value
    remain?: number;  // 저장된 잔액(있으면)
  };

  /**
   * 사용 결과를 부모에 알림
   * - 부분 사용이면 nextRemain(>0) 전달
   * - 전액 사용(또는 일반권 사용)이면 nextRemain=0 전달
   *   => 부모는 load()로 동기화하거나, 리스트에서 제거/카운트-1 처리
   */
  onUpdated?: (nextRemain: number) => void;
};

const KRW = (n: number) => n.toLocaleString();

/** 숫자 입력 -> 숫자값으로, 쉼표/문자 제거 */
const parseIntAmount = (s: string) => {
  const v = Number(String(s).replace(/[^\d]/g, ''));
  return Number.isFinite(v) ? v : 0;
};

const QuickGiftModal: React.FC<QuickGiftModalProps> = ({
  open,
  onOpenChange,
  gift,
  onUpdated,
}: QuickGiftModalProps) => {
  const isAmount = typeof gift.face === 'number' && gift.face > 0;

  // 잔액은 저장소->prop 순으로 우선
  const currentRemain = useMemo(() => {
    if (!isAmount) return undefined;
    const store = getBalance(gift.id);
    return store?.remain ?? gift.remain ?? gift.face!;
  }, [gift.id, gift.remain, gift.face, isAmount]);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 금액 입력(문자열로 보관 → 화면에 천단위 포맷 표시)
  const [amountText, setAmountText] = useState('');
  const amountNum = parseIntAmount(amountText);

  const [localOriginalUrl, setLocalOriginalUrl] = useState<string | null>(null);

  // 모달 열릴 때 입력값/에러 초기화
  // useEffect(() => {
  //   if (open) {
  //     setAmountText('');
  //     setError(null);
  //     setBusy(false);
  //   }
  // }, [open]);
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!open) return;
      // prop으로 originalImageUrl가 들어오면 그걸 쓰고, 아니면 IndexedDB 조회
      if (!gift.originalImageUrl) {
        const url = await getOriginalObjectURLByGifticonId(gift.id);
        if (!alive) return;
        setLocalOriginalUrl(url);
      } else {
        setLocalOriginalUrl(null);
      }
    })();
    return () => {
      alive = false;
      if (localOriginalUrl) {
        URL.revokeObjectURL(localOriginalUrl);
        setLocalOriginalUrl(null);
      }
    };
  }, [open, gift.id, gift.originalImageUrl]);

  // 표시용 이미지 URL(원본이 있으면 우선)
  const imgUrl = gift.originalImageUrl || localOriginalUrl || gift.imageUrl || '';


  // ===== 일반권/전액 사용 처리 =====
  const submitFullUse = async () => {
    setBusy(true);
    setError(null);
    try {
      // 금액권이면 잔액 기록 제거
      if (isAmount) removeBalance(gift.id);
      // 서버 사용완료
      await markGifticonUsed(gift.id);
      await deleteOriginalByGifticonId(gift.id); // ★ 원본 삭제(선택)
      onUpdated?.(0);
      onOpenChange(false);
    } catch (e: any) {
      setError(e?.message ?? '사용 처리 중 오류가 발생했습니다.');
    } finally {
      setBusy(false);
    }
  };

  // ===== 금액권 부분 사용 처리 =====
  const submitPartialUse = async () => {
    if (!isAmount) return;

    // 1) 기본 검증
    if (!amountNum || amountNum <= 0) {
      setError('올바른 사용 금액을 입력해 주세요.');
      return;
    }

    if (amountNum > (currentRemain ?? 0)) {
      setError('입력 금액이 잔액을 초과합니다.');
      return;
    }

    // 2) 전액 사용인 경우 한 번 더 확인
    if (amountNum === currentRemain) {
      const ok = window.confirm('전액 사용으로 처리됩니다. 계속하시겠어요?');
      if (!ok) return;
    }


    setBusy(true);
    setError(null);

    try {
      // 저장소에 없으면 초기화(잔액 = currentRemain)
      upsertBalance(gift.id, gift.face!, currentRemain);
      const next = deduct(gift.id, amountNum);
      if (!next) throw new Error('잔액 저장에 실패했습니다.');

      if (next.remain <= 0) {
        // 잔액이 0이 되었으면 별도 컨펌 없이 즉시 사용완료
        await markGifticonUsed(gift.id);
        removeBalance(gift.id);
        onUpdated?.(0);
        onOpenChange(false);
        return;
      }

      // 부분 사용 → 부모에 잔액 알려주고 닫기
      onUpdated?.(next.remain);
      onOpenChange(false);
    } catch (e: any) {
      setError(e?.message ?? '금액 차감 중 오류가 발생했습니다.');
    } finally {
      setBusy(false);
    }
  };


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* <DialogContent className="w-[min(480px,92vw)] p-0 overflow-hidden"> */}
      <DialogContent className="radius-l bg-[var(--bg-1)] text-1 border border-[var(--divider-1)] p-0 pt-2 pb-6 w-[360px]">
        <DialogHeader className="p-4">
          <DialogTitle className="text-[15px] font-semibold line-clamp-1">
            {gift.title}
          </DialogTitle>
        </DialogHeader>

        {/* 이미지(바코드 포함) */}
        <div className="p-4">
          <div className="rounded-xl overflow-hidden bg-gray-50">
            {imgUrl ? (
              <img
                src={imgUrl}
                alt={gift.title}
                className="w-full max-h-[340px] object-contain bg-white"
                draggable={false}
              />
            ) : (
              <div className="h-[240px] w-full grid place-items-center text-sm text-gray-500">
                이미지가 없습니다
              </div>
            )}
          </div>
          {/* 필요 시 여기 바코드 확대/밝기 토글 같은 UI를 추가해도 됨 */}
        </div>

        {/* 액션 영역 */}
        <div className="px-4 pb-5">
          {isAmount ? (
            <>
              <div className="text-xl text-gray-700 mb-2">
                잔액: <b>{KRW(currentRemain!)}원</b>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="tel"
                  inputMode="numeric"
                  className="flex-1 rounded-md border px-3 py-2"
                  placeholder="사용 금액"
                  value={amountText}
                  onChange={(e) => {
                    const onlyNum = e.target.value.replace(/[^\d]/g, '');
                    // 천단위 포맷
                    const formatted = onlyNum.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                    setAmountText(formatted);
                    setError(null);
                  }}
                />
                <Button
                  className="px-3"
                  onClick={() => {setAmountText(''); setError(null)}}
                >
                  초기화
                </Button>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2">
                {[1000, 3000, 5000, 10000].map((v) => (
                  <button
                    key={v}
                    className="rounded-md border px-2 py-2 text-sm"
                    onClick={() => {
                      const next = parseIntAmount(amountText) + v;
                      setAmountText(KRW(next));
                      setError(null);
                    }}
                  >
                    +{KRW(v)}
                  </button>
                ))}
              </div>

              {error && <div className="mt-3 text-sm text-red-500">{error}</div>}

              <div className="mt-4 flex gap-2">
                <Button
                  className="flex-1 h-11 disabled:opacity-60"
                  onClick={submitPartialUse}
                  disabled={busy || amountNum <= 0}
                  >
                  {busy ? '처리 중…' : '차감하기'}
                </Button>
                <Button
                  className="h-11 px-4 disabled:opacity-60"
                  onClick={submitFullUse}
                  disabled={busy}
                >
                  {busy ? '처리 중…' : '전액 사용'}
                </Button>
              </div>
            </>
          ) : (
            <>
              {error && <div className="mb-3 text-sm text-red-500">{error}</div>}
              <Button onClick={submitFullUse} 
              className='w-full'
              disabled={busy}
              >
              {busy ? '처리 중…' : '사용완료'}

              </Button>
              <button
                onClick={submitFullUse}
                disabled={busy}
              >
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QuickGiftModal;
