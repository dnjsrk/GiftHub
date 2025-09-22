import React from 'react';
import MyGifticonItem from '../common/MyGifticonItem';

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
};

const GifticonHorizontalList: React.FC<Props> = ({
  items,
  onItemClick,
  emptyText = '사용 가능한 기프티콘이 없어요',
}) => {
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
              onClick={() => onItemClick?.(g)}
              actionType="use"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default GifticonHorizontalList;
