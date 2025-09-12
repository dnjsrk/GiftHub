import Button from './Button';

type MyGifticonItemProps = {
  brand: string;
  product: string;
  expireDate: string;
  imageUrl: string;
  onClick?: () => void;
};

const MyGifticonItem = ({
  brand,
  product,
  expireDate,
  imageUrl,
  // onClick,
}: MyGifticonItemProps) => {
  return (
    <div className="flex flex-col items-start p-s gap-xs bg-3 radius-s w-[163px] h-[220px]">
      {/* 이미지 */}
      <img
        src={imageUrl}
        alt={product}
        className="w-full h-[106px] object-cover radius-s"
      />

      {/* 브랜드명 */}
      <div className="label-s text-1 ">{brand}</div>

      {/* 상품명 */}
      <div className="label-m text-1 fw-700">{product}</div>

      {/* 유효기간 */}
      <div className="label-s text-1">
        유효기간 <span className="ml-1 text-3 fs-xs">{expireDate}</span>
      </div>

      <div className="w-full flex justify-center pt-2">
        <Button
          variant="primary"
          size="s"
          className="w-[150px] font-light"
          onClick={() => {}}
          children="바로가기"
        />
      </div>
    </div>
  );
};

export default MyGifticonItem;
