// src/components/trade/TradeGifticonItem.tsx
import React from "react";
import type { PostSummaryWire } from "@/api/trade";

type Props = {
  item: PostSummaryWire;
  /**
   * 메인: "brand"  → 브랜드명 노출
   * 다른 페이지(브랜드 상세 등): "expiry" → 유효기간 노출
   */
  subInfoMode?: "brand" | "expiry";
  onClick?: () => void;   // 카드 클릭(상세 진입 등)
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
  const {
    menu_image_url,
    menu_name,
    brand_name,
    menu_price,
    post_price,
    expire_at,
  } = item;

  // 할인율 계산
  const pct =
    menu_price > 0
      ? Math.max(0, Math.round(((menu_price - post_price) / menu_price) * 100))
      : undefined;

  // 하위 텍스트
  const subText =
    subInfoMode === "expiry"
      ? expire_at
        ? `유효기간 ${formatDate(expire_at)}`
        : "유효기간 정보 없음"
      : brand_name ?? "";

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
          src={menu_image_url}
          alt={menu_name}
          className="w-full h-full object-cover"
          draggable={false}
        />
      </div>

      {/* 본문 */}
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-medium text-zinc-800 truncate">{menu_name}</p>
        <p className="text-sm text-zinc-500 mt-0.5 truncate">{subText}</p>

        <div className="mt-1 flex items-center gap-2">
          {typeof pct === "number" && (
            <span className="text-emerald-600 text-xs font-semibold">{pct}%</span>
          )}
          <span className="text-[15px] font-semibold">{formatWon(post_price)}</span>
          {menu_price ? (
            <span className="text-xs text-zinc-400 line-through">
              {formatWon(menu_price)}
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
