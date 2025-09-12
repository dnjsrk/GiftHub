// TradePriceModal.tsx
import React, { useEffect, useMemo, useState } from "react";
import Button from "../common/Button";

type Props = {
  open: boolean;                // 모달 열림 여부
  title: string;                // 모달 상단 제목 (예: "스타벅스 아이스 아메리카노")
  listPrice: number;            // 상한선 (등록된 판매가)
  minPrice?: number;            // 하한선 (기본값 0)
  defaultValue?: number;        // 초기 표시값 (선택)
  onClose: () => void;          // 닫기 이벤트 핸들러
  onSubmit: (p: { proposed: number }) => Promise<void> | void; // 제출 이벤트 핸들러
};

// 금액 포맷터 (천단위 콤마 + 원 단위)
const fmt = (n: number | string) =>
  new Intl.NumberFormat("ko-KR").format(Number(String(n).replace(/[^\d]/g, "")));

// 입력 문자열 → 숫자 변환
const parseNum = (s: string) => {
  const onlyDigits = s.replace(/[^\d]/g, ""); // 숫자 외 제거
  return onlyDigits ? Number(onlyDigits) : null;
};

const TradePriceModal: React.FC<Props> = ({
  open,
  title,
  listPrice,
  minPrice = 0,
  defaultValue,
  onClose,
  onSubmit,
}) => {
  // 입력값 원본 (문자열)
  const [raw, setRaw] = useState<string>("");

  // 파싱된 숫자값
  const [val, setVal] = useState<number | null>(null);

  // 로딩 상태 (중복 제출 방지용)
  const [loading, setLoading] = useState(false);

  // 사용자가 입력을 건드렸는지 여부
  const [touched, setTouched] = useState(false);

  // 모달 열릴 때 초기화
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
  }, [open, defaultValue]);

  // 입력 변경 핸들러
  const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const next = e.target.value;
    setRaw(next);
    setTouched(true);
    setVal(parseNum(next)); // 숫자만 저장
  };

  // 검증 로직
  const error = useMemo(() => {
    if (!touched) return null;
    if (val == null) return "금액을 입력해주세요.";
    if (val > listPrice) return `판매가(₩${fmt(listPrice)})를 초과할 수 없어요.`;
    if (val < minPrice) return `최소 ₩${fmt(minPrice)} 이상부터 제안할 수 있어요.`;
    return null;
  }, [touched, val, listPrice, minPrice]);

  // 버튼 활성화 조건
  const canSubmit = val != null && !error && !loading;

  // 제출 함수
  const submit = async () => {
    if (!canSubmit || val == null) return;
    setLoading(true);
    try {
      await onSubmit({ proposed: val }); // 부모에서 API 연결
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null; // 닫힌 상태에서는 아무것도 렌더링하지 않음

  return (
    <div
      role="dialog"
      aria-modal
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
      onClick={onClose} // 바깥 클릭 시 닫기
    >
      <section
        className="w-full sm:w-[360px] rounded-2xl bg-white p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()} // 모달 내부 클릭은 이벤트 버블링 차단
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

        {/* 입력 필드 */}
        <label className="block">
          <div className="rounded-full border border-zinc-200 h-12 px-4 flex items-center">
            <input
              inputMode="numeric"        // 모바일 키패드 숫자 모드
              pattern="\d*"
              type="tel"
              value={raw ? `${fmt(raw)}` : ""} // 표시값은 포맷팅
              onChange={handleChange}
              placeholder={`${fmt(minPrice)}`}
              className="w-full outline-none text-base"
              aria-label="제안 가격"
            />
            <span className="ml-1 text-zinc-500">원</span>
          </div>
        </label>

        {/* 검증 메시지 */}
        {error ? (
          <p className="mt-2 body-3 text-red-500">{error}</p>
        ) : (
          <p className="mt-2 body-3 text-zinc-500">
            {val != null ? (
              <>제안가: <b>₩{fmt(val)}</b></>
            ) : (
              <>제안가를 입력하세요.</>
            )}
          </p>
        )}

        {/* 버튼 영역 */}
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

        {/* 안내 텍스트 (선택) */}
        <div className="mt-3 text-[11px] text-zinc-400">
          판매가 상한: ₩{fmt(listPrice)} · 최소 제안: ₩{fmt(minPrice)}
        </div>
      </section>
    </div>
  );
};

export default TradePriceModal;
