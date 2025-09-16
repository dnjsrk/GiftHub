import React, { useState } from 'react';
import GiftCarousel from '@/components/main/GiftCarousel';

const sample: GiftCard[] = [
  {
    id: 1,
    brand: '메가MGC커피',
    name: '디지털상품권 5천원권',
    price: 4200,
    imageUrl: '/imgs/mega1.jpg',
    barcode: '8591-3671-2874-4374',
  },
  {
    id: 2,
    brand: '메가MGC커피',
    name: '디지털상품권 1만원권',
    price: 8200,
    imageUrl: '/imgs/mega2.jpg',
    barcode: '8591-1000-2874-4374',
  },
  {
    id: 3,
    brand: '메가MGC커피',
    name: '디지털상품권 2만원권',
    price: 16200,
    imageUrl: '/imgs/mega3.jpg',
    barcode: '8591-2000-2874-4374',
  },
];

const MainPage = () => {
  const [giftconAmt, setGifticonAmt] = useState(0);
  return (
    <>
      <section className="">
        <p>
          기프티콘
          <span>{}장</span>
        </p>
      </section>
      <div className="mx-auto w-full max-w-[420px] p-3">
        <GiftCarousel
          items={sample}
          onUse={(card) => {
            // 사용처리 API 호출 or 상태 업데이트
            console.log('사용처리:', card);
          }}
          autoPlay={false} // 필요 시 true
        />
      </div>
    </>
  );
};

export default MainPage;
