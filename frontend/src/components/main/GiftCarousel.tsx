import React, { useEffect, useMemo, useRef, useState } from 'react';
import UseCheckBtn from '@components/main/UseCheckBtn';
import UsePanel from './UsePanel';

export type GiftCard = {
  id: number;
  brand: string;
  name: string;
  price: number; // 표시용
  imageUrl: string;
  barcode: string;
  isUsed?: boolean;
};

type GiftCarouselProps = {
  items: GiftCard[];
  onUse?: (card: GiftCard) => void; // 사용처리 콜백
  autoPlay?: boolean; // 필요 없으면 false
  interval?: number; // ms
  className?: string;
};

const SWIPE_UP_THRESHOLD_PX = 40; // 위로 스와이프 감지 민감도

const GiftCarousel: React.FC<GiftCarouselProps> = ({
  items,
  onUse,
  autoPlay = false,
  interval = 3500,
  className = '',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [index, setIndex] = useState(0);
  const [pause, setPause] = useState(false);
  const [showUsePanel, setShowUsePanel] = useState(false);

  // 좌우 이동
  const goTo = (i: number) => {
    if (!trackRef.current) return;
    const track = trackRef.current;
    const clamped = Math.max(0, Math.min(items.length - 1, i));
    const target = track.children[clamped] as HTMLElement | undefined;
    if (!target) return;
    track.scrollTo({ left: target.offsetLeft, behavior: 'smooth' });
    setIndex(clamped);
  };
  const prev = () => goTo(index - 1);
  const next = () => goTo(index + 1);

  // 현재 슬라이드 추적 (사용자가 손으로 스와이프해도 인덱스 반영)
  useEffect(() => {
    const root = trackRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (es) => {
        const visible = es
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const i = Array.from(root.children).indexOf(visible.target as Element);
        if (i >= 0) setIndex(i);
      },
      { root, threshold: 0.6 },
    );
    Array.from(root.children).forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [items.length]);

  // 오토플레이(마우스 오버/포커스 시 일시정지)
  useEffect(() => {
    if (!autoPlay || items.length <= 1) return;
    const id = setInterval(() => {
      if (!pause) next();
    }, interval);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, interval, pause, index, items.length]);

  // 위로 스와이프 감지
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let sx = 0,
      sy = 0,
      dx = 0,
      dy = 0,
      dragging = false;

    const onPointerDown = (e: PointerEvent) => {
      // 카드 영역에서 시작했는지 확인: trackRef 전체에서 잡아도 됨
      dragging = true;
      sx = e.clientX;
      sy = e.clientY;
      dx = 0;
      dy = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      dx = e.clientX - sx;
      dy = e.clientY - sy;
      // 위로 크게 스와이프 하려는 제스처일 때 수직 스크롤 막기
      if (Math.abs(dy) > Math.abs(dx) && dy < -10) {
        e.preventDefault();
      }
    };
    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      // 수직 우선 + 위로 임계치 이상
      if (Math.abs(dy) > Math.abs(dx) && dy <= -SWIPE_UP_THRESHOLD_PX) {
        setShowUsePanel(true);
      }
    };

    // 터치 환경 대응용: passive false 필요 (preventDefault)
    el.addEventListener('pointerdown', onPointerDown, { passive: true });
    el.addEventListener('pointermove', onPointerMove as any, {
      passive: false,
    });
    el.addEventListener('pointerup', onPointerUp, { passive: true });
    el.addEventListener('pointercancel', onPointerUp, { passive: true });

    return () => {
      el.removeEventListener('pointerdown', onPointerDown as any);
      el.removeEventListener('pointermove', onPointerMove as any);
      el.removeEventListener('pointerup', onPointerUp as any);
      el.removeEventListener('pointercancel', onPointerUp as any);
    };
  }, []);

  // 점 네비게이션
  const dots = useMemo(
    () =>
      items.map((_, i) => (
        <button
          key={i}
          onClick={() => goTo(i)}
          aria-label={`${i + 1} / ${items.length}로 이동`}
          aria-current={i === index}
          className={`h-2 w-2 rounded-full transition
            ${i === index ? 'scale-125 bg-black/80' : 'bg-black/30 hover:bg-black/50'}`}
        />
      )),
    [items.length, index],
  );

  const current = items[index];

  return (
    <div
      className={`relative ${className}`}
      aria-roledescription="carousel"
      aria-label="기프티콘 캐러셀"
      onMouseEnter={() => setPause(true)}
      onMouseLeave={() => setPause(false)}
      onFocus={() => setPause(true)}
      onBlur={() => setPause(false)}
    >
      {/* 상단 제목/카운트 영역은 필요 시 외부에서 구성 */}
      {/* 트랙 */}
      <div
        ref={trackRef}
        className="
          flex w-full overflow-x-auto scroll-smooth snap-x snap-mandatory
          select-none
          [-ms-overflow-style:'none'] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          touch-pan-x
        "
        style={{ touchAction: 'pan-x pan-y' }} // 수평/수직 둘 다 추적
      >
        {items.map((card) => (
          <div key={card.id} className="snap-center shrink-0 w-full px-4">
            {/* 카드 뷰 */}
            <div className="relative mt-4 rounded-2xl bg-white shadow-lg">
              {/* 이미지 영역 */}
              <div className="relative mx-4 -mt-6 h-[160px] rounded-xl bg-gray-100 shadow-md overflow-hidden">
                <img
                  src={card.imageUrl}
                  alt={`${card.brand} ${card.name}`}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
              </div>

              {/* 본문 */}
              <div className="px-5 py-4">
                <div className="text-[13px] text-gray-500">{card.brand}</div>
                <div className="mt-1 text-[15px] font-semibold text-gray-900">
                  {card.name}
                </div>
                <div className="mt-2 text-[20px] font-bold text-green-600">
                  {card.price.toLocaleString()} 원
                </div>

                {/* 점 네비게이션 */}
                {items.length > 1 && (
                  <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2">
                    <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 shadow">
                      {dots}
                    </div>
                  </div>
                )}

                {/* 바코드 (가짜) */}
                <div className="mt-4 h-[54px] w-full rounded-md bg-[repeating-linear-gradient(90deg,#000_0_2px,#fff_2px_4px)]" />
                <div className="mt-1 text-center text-[12px] tracking-[0.2em] text-gray-600">
                  {card.barcode}
                </div>
              </div>

              {/* 사용 완료 배지(선택 사항) */}
              {card.isUsed && (
                <div className="absolute right-4 top-2 rounded-full bg-emerald-50 px-3 py-1 text-[12px] font-semibold text-emerald-700 shadow">
                  사용완료
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 좌/우 버튼 (루프 없음) */}
      {items.length > 1 && (
        <>
          <button
            aria-label="이전"
            disabled={index === 0}
            onClick={prev}
            className={`absolute left-2 top-[120px] -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 shadow
              ${index === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white'}`}
          >
            ◀
          </button>
          <button
            aria-label="다음"
            disabled={index === items.length - 1}
            onClick={next}
            className={`absolute right-2 top-[120px] -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 shadow
              ${index === items.length - 1 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white'}`}
          >
            ▶
          </button>
        </>
      )}

      {/* 위로 스와이프 → 사용처리 패널 */}
      <UsePanel
        open={showUsePanel}
        onClose={() => setShowUsePanel(false)}
        onUse={() => {
          setShowUsePanel(false);
          if (current && onUse) onUse(current);
        }}
      />
    </div>
  );
};

export default GiftCarousel;
