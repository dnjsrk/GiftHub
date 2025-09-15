// TradePriceModal.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import Button from "../common/Button";

type Props = {
  open: boolean;                 // 모달 열림 여부
  title: string;                 // 제목
  listPrice: number;             // 상한(판매가)
  defaultValue?: number;         // 초기값(선택)
  onClose: () => void;           // 닫기
  onSubmit: (p: { proposed: number }) => Promise<void> | void; // 제출
};

// 천단위 포맷
const fmt = (n: number | string) =>
  new Intl.NumberFormat("ko-KR").format(
    Number(String(n).replace(/[^\d]/g, ""))
  );

// 입력 문자열 → 숫자
const toNum = (s: string) => {
  const d = s.replace(/[^\d]/g, "");
  return d ? Number(d) : null;
};

const TradePriceModal: React.FC<Props> = ({
  open,
  title,
  listPrice,
  defaultValue,
  onClose,
  onSubmit,
}) => {
  const [raw, setRaw] = useState("");
  const [val, setVal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);

  // 입력창 포커스용 ref
  const inputRef = useRef<HTMLInputElement>(null);

  // 열릴 때 초기화 + 입력 포커스
  useEffect(() => {
    if (!open) return;
    if (defaultValue != null) {
      setRaw(String(defaultValue));
      setVal(defaultValue);
    } else {
      setRaw("");
      setVal(null);
    }
    setTouched(false);
    setLoading(false);

    // 약간의 지연 후 포커스(모달 애니메이션 고려)
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, [open, defaultValue]);

  // 입력
  const onChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    setRaw(e.target.value);
    setTouched(true);
    setVal(toNum(e.target.value));
  };

  // Enter로 제출
  const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (canSubmit) submit();
    }
  };

  // 검증(최소가 없음)
  const error = useMemo(() => {
    if (!touched) return null;
    if (val == null) return "금액을 입력해주세요.";
    if (val > listPrice) return `판매가(₩${fmt(listPrice)})를 초과할 수 없어요.`;
    return null;
  }, [touched, val, listPrice]);

  const canSubmit = val != null && !error && !loading;

  const submit = async () => {
    if (!canSubmit || val == null) return;
    setLoading(true);
    try {
      await onSubmit({ proposed: val });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
      onClick={onClose} // 바깥 클릭 시 닫기
    >
      <section
        className="w-full sm:w-[360px] rounded-2xl bg-white p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()} // 내부 클릭은 버블 차단
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="title-3 text-zinc-700 truncate">{title}</h2>
          <button
            aria-label="닫기"
            onClick={onClose}
            className="w-8 h-8 -mr-1 text-zinc-400 hover:text-zinc-600"
          >
            ✕
          </button>
        </div>

        {/* 입력 */}
        <label className="block">
          <div className="rounded-full border border-zinc-200 h-12 px-4 flex items-center">
            <input
              ref={inputRef}
              inputMode="numeric"
              pattern="\d*"
              type="tel"
              value={raw ? fmt(raw) : ""}
              onChange={onChange}
              onKeyDown={onKeyDown}             
              className="w-full outline-none text-base text-right"
              aria-label="제안 가격"
            />
            <span className="ml-1 text-zinc-500">원</span>
          </div>
        </label>

        {/* 필요 시 메시지 재활성화
        {error ? (
          <p className="mt-2 body-3 text-red-500 text-right">{error}</p>
        ) : (
          <p className="mt-2 body-3 text-zinc-500 text-right">
            {val != null ? <>제안가: <b>₩{fmt(val)}</b></> : <>제안가를 입력하세요.</>}
          </p>
        )} */}

        {/* 버튼 */}
        <div className="mt-4 flex justify-between gap-2">
          <Button
            variant="tertiary"
            size="m"
            className="w-[160px]"
            onClick={onClose}
            disabled={loading}
          >
            취소
          </Button>
          <Button
            variant="primary"
            size="m"
            className="w-[160px]"
            onClick={submit}
            disabled={!canSubmit}
          >
            {loading ? "전송 중..." : "찔러보기"}
          </Button>
        </div>

        {/* 가이드 */}
        <div className="mt-3 text-[11px] text-zinc-400">
          판매가 상한: ₩{fmt(listPrice)}
        </div>
      </section>
    </div>
  );
};

export default TradePriceModal;
