import UsedMark from '../wallet/UsedMark';
import Button from './Button';

type MyGifticonItemProps = {
  id: number;
  brand: string;
  title: string;
  expires_at: string;
  image_url: string;
  onClick?: () => void;
  selected?: string; // 추가: 상태에 따라 버튼 상태 변경
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}. ${m}. ${d}`;
};

const MyGifticonItem = ({
  brand,
  title,
  expires_at,
  image_url,
  onClick,
  selected,
}: MyGifticonItemProps) => {
  return (
    <div className="flex flex-col items-start p-s gap-xs bg-3 radius-s w-full relative">
      {/* 이미지 */}
      <img
        src={image_url}
        alt={title}
        className="w-full h-[106px] object-cover radius-s"
      />
      {selected === 'used' && (
        <div className="absolute top-4 right-4 z-10 pointer-events-none">
          <UsedMark />
        </div>
      )}
      {/* 브랜드명 */}
      <div className="label-s text-1">{brand}</div>

      {/* 상품명 */}
      <div className="label-m text-1 fw-700">{title}</div>

      {/* 유효기간 */}
      <div className="label-s text-1">
        유효기간{' '}
        <span className="ml-1 text-3 fs-xs">{formatDate(expires_at)}</span>
      </div>

      <div className="w-full flex justify-center pt-2">
        {selected !== 'used' && (
          <Button
            variant="primary"
            size="s"
            className="w-[150px] font-light"
            onClick={onClick}
            children={
              selected === 'available' ? '판매하러가기' : '가격수정하기'
            }
          />
        )}
      </div>
    </div>
  );
};

export default MyGifticonItem;
