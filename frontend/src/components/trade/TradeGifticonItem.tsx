import React from "react";
import type { PostListItem } from "@/api/trade";

type Props = {
  item: PostListItem;
  /**
   * 메인: "brand"  → 브랜드명 노출
   * 브랜드 상세 등: "expiry" → 유효기간 노출
   */
  subInfoMode?: "brand" | "expiry";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
};

function TradeGifticonItem({
  item,
  subInfoMode = "brand",
  onClick,
  disabled,
  className = "",
}: Props) {
  // 새 스펙(camelCase) 기준으로 구조분해
  const {
    menuImageUrl,
    menuName,
    brandName,
    menuPrice,
    postPrice,
    expiresAt, // 브랜드별 목록에서만 올 수도 있음
  } = item;

  // 할인율 계산
  const pct =
    menuPrice > 0
      ? Math.max(0, Math.round(((menuPrice - postPrice) / menuPrice) * 100))
      : undefined;

  // 하위 텍스트
  const subText =
    subInfoMode === "expiry"
      ? expiresAt
        ? `유효기간 ${formatDate(expiresAt)}`
        : "유효기간 정보 없음"
      : brandName ?? "";

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.();
    }
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      onKeyDown={handleKeyDown}
      className={[
        "flex items-center gap-4 p-3 rounded-2xl bg-white shadow-sm",
        "transition-transform duration-200 [touch-action:manipulation]",
        "focus:outline-none focus:ring-2 focus:ring-emerald-300",
        disabled
          ? "opacity-60 pointer-events-none"
          : "active:scale-[0.99] hover:scale-[1.02]",
        className,
      ].join(" ")}
    >
      {/* 썸네일 */}
      <div className="w-20 h-20 rounded-2xl bg-emerald-50 ring-1 ring-emerald-100 overflow-hidden grid place-items-center shrink-0">
        <img
          src={menuImageUrl}
          alt={menuName}
          className="w-full h-full object-cover"
          draggable={false}
        />
      </div>

      {/* 본문 */}
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-medium text-zinc-800 truncate">
          {menuName}
        </p>
        <p className="text-sm text-zinc-500 mt-0.5 truncate">{subText}</p>

        <div className="mt-1 flex items-center gap-2">
          {typeof pct === "number" && (
            <span className="text-emerald-600 text-xs font-semibold">{pct}%</span>
          )}
          <span className="text-[15px] font-semibold">{formatWon(postPrice)}</span>
          {menuPrice ? (
            <span className="text-xs text-zinc-400 line-through">
              {formatWon(menuPrice)}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ---------- utils ---------- */
function formatWon(n: number) {
  return `${n.toLocaleString()}원`;
}
function formatDate(s: string) {
  const d = new Date(s);
  if (!isNaN(d.getTime())) {
    const yy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yy}.${mm}.${dd}`;
  }
  return s;
}

export default TradeGifticonItem;
