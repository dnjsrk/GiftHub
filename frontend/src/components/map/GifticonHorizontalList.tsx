import React, { useEffect, useRef, useState } from 'react';
import MyGifticonItem from '../common/MyGifticonItem';
import QuickGiftModal from '@/components/main/QuickGiftModal';
import { parseKRWFromTitle } from '@/utils/money';

export type Gifticon = {
  gifticon_id: number;
  image_url: string;
  brand: string;
  title: string;
  expires_at: string;
};

type Props = {
  items: Gifticon[];
  onItemClick?: (g: Gifticon) => void;
  emptyText?: string;
  /** 옵션: 최소/최대 카드 높이 (px) */
  minItemHeight?: number;
  maxItemHeight?: number;
};

const GifticonHorizontalList: React.FC<Props> = ({
  items,
  onItemClick,
  emptyText = '사용 가능한 기프티콘이 없어요',
  minItemHeight = 200,
  maxItemHeight = 320,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [target, setTarget] = useState<Gifticon | null>(null);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [itemHeight, setItemHeight] = useState<number | null>(null);

  useEffect(() => {
    if (!wrapRef.current) return;

    const el = wrapRef.current;
    const ro = new ResizeObserver(() => {
      // 사용 가능한 높이 = 컨테이너 실제 높이 - 상하 패딩/마진 여유
      const h = el.clientHeight - 16; // 여유치
      const clamped = Math.max(minItemHeight, Math.min(h, maxItemHeight));
      setItemHeight(clamped);
    });

    ro.observe(el);
    // 초기 계산
    const h = el.clientHeight - 16;
    setItemHeight(Math.max(minItemHeight, Math.min(h, maxItemHeight)));

    return () => ro.disconnect();
  }, [minItemHeight, maxItemHeight]);

  const handleClick = (g: Gifticon) => {
    setTarget(g);
    setModalOpen(true);
    onItemClick?.(g);
  };

  if (!items.length) {
    return <div className="text-2 body-2 py-4">{emptyText}</div>;
  }

  return (
    <div className="overflow-x-auto no-scrollbar">
      <div className="flex gap-5 px-1 py-2 snap-x snap-mandatory">
        {items.map((g) => (
          <div key={g.gifticon_id} className="snap-start shrink-0 w-[180px]">
            <MyGifticonItem
              gifticon_id={g.gifticon_id}
              image_url={g.image_url}
              brand={g.brand}
              title={g.title}
              expires_at={g.expires_at}
              onClick={() => handleClick(g)}
              actionType="use"
              height={itemHeight ?? undefined}
            />
          </div>
        ))}
      </div>

      {target && (
        <QuickGiftModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          gift={{
            id: target.gifticon_id,
            title: target.title,
            imageUrl: target.image_url,
            face: parseKRWFromTitle(target.title),
          }}
        />
      )}
    </div>
  );
};

export default GifticonHorizontalList;
