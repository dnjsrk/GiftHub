import Button from './Button';

type MyGifticonItemProps = {
  id: number;
  brand: string;
  title: string;
  expires_at: string;
  image_url: string;
  onClick?: () => void;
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
}: MyGifticonItemProps) => {
  return (
    <div className="flex flex-col items-start p-s gap-xs bg-3 radius-s w-full">
      {/* 이미지 */}
      <img
        src={image_url}
        alt={title}
        className="w-full h-[106px] object-cover radius-s"
      />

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
        <Button
          variant="primary"
          size="s"
          className="w-[150px] font-light"
          onClick={onClick}
        >
          바로가기
        </Button>
      </div>
    </div>
  );
};

export default MyGifticonItem;
