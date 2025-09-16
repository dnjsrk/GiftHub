import React, { useState } from 'react';
import GiftCarousel from '@/components/main/GiftCarousel';
import megacoffe from '@/assets/item/megacoffe.png';

const sample: GiftCard[] = [
  {
    id: 1,
    name: '메가커피 디지털상품권 5천원권',
    price: 4200,
    imageUrl: megacoffe,
    barcode: '8591-3671-2874-4374',
  },
  {
    id: 2,
    name: '메가커피 디지털상품권 1만원권',
    price: 8200,
    imageUrl: megacoffe,
    barcode: '8591-1000-2874-4374',
  },
  {
    id: 3,
    name: '메가커피 디지털상품권 2만원권',
    price: 16200,
    imageUrl: megacoffe,
    barcode: '8591-2000-2874-4374',
  },
];

const MainPage = () => {
  const [giftconAmt, setGifticonAmt] = useState(0);
  return (
    <>
      <section className="label-l p-m shadow-sm">
        <p className="text-[#464a4d]">
          기프티콘
          <span className="text-[#25a36a] fw-700"> {}장</span>
        </p>
      </section>
      <div className="mx-auto w-full max-w-[420px]">
        <GiftCarousel
          items={sample}
          onUse={(card) => {
            // 사용처리 API 호출 or 상태 업데이트
            console.log('사용처리:', card);
          }}
        />
      </div>
    </>
  );
};

export default MainPage;
