import React, { useState } from 'react';
import Button from '../common/Button';

export type TradeDecisionModalProps = {
  open: boolean;
  title: string;
  message?: string; 
  confirmLabel?: string; 
  cancelLabel?: string; 
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
};

const TradeDecisionModal: React.FC<TradeDecisionModalProps> = ({
  open,
  title,
  message = '구매하시겠습니까?',
  confirmLabel = '구매하기',
  cancelLabel = '취소',
  onClose,
  onConfirm,
}) => {
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleConfirm = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
      onClick={onClose} // 바깥 클릭 닫기
    >
      <section
        className="w-full sm:w-[360px] rounded-2xl bg-white p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()} // 내부 클릭 버블 차단
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-2">
          <h2 className="title-3 text-zinc-700 truncate">{title}</h2>
          <button
            aria-label="닫기"
            onClick={onClose}
            className="w-8 h-8 -mr-1 text-zinc-400 hover:text-zinc-600"
          >
            ✕
          </button>
        </div>

        {/* 본문 */}
        <p className="text-center text-[15px] text-zinc-600 py-3">{message}</p>

        {/* 버튼 영역 (TradePriceModal과 동일한 폭/배치) */}
        <div className="mt-3 flex justify-between gap-2">
          <Button
            variant="tertiary"
            size="m"
            className="w-[160px]"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            size="m"
            className="w-[160px]"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? '처리 중...' : confirmLabel}
          </Button>
        </div>
      </section>
    </div>
  );
};

export default TradeDecisionModal;