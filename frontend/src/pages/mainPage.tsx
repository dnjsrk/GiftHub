import React, { useEffect, useState } from 'react';
import GiftCarousel from '@/components/main/GiftCarousel';
import { fetchMyGifticonCounts, fetchMyGifticons } from '@/api/wallet';

export type GiftCard = {
  id: number;
  image_url: string;
  brand: string;
  title: string;
  expires_at: string;
  post_id: number | null;
};

export type MyGifticonCountsWire = {
  available: number;
  for_sale: number;
  used: number;
};

const MainPage = () => {
  const [countAvailable, setCountAvailable] = useState(0);
  const [cards, setCards] = useState<CarouselItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // 보관함 응답 → 캐러셀 아이템으로 매핑
  const toCarouselItem = (g: MyGifticonsWire): CarouselItem => ({
    id: g.id,
    name: g.title, // title을 표시명으로
    price: 0, // 가격 데이터가 없으니 0(또는 숨기려면 GiftCarousel에 optional 처리 권장)
    imageUrl: g.image_url,
    barcode: `GH-${String(g.id).padStart(8, '0')}`, // 임시 바코드(없으면 컴포넌트 optional 처리 추천)
  });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        // 두 API를 병렬 호출
        const [counts, list] = await Promise.all([
          fetchMyGifticonCounts(),
          fetchMyGifticons({ status: 'available', limit: 5 }), // ← 오타 주의!
        ]);

        if (cancelled) return;

        setCountAvailable(counts.available);
        setCards(list.items.map(toCarouselItem));
      } catch (e: any) {
        if (!cancelled) setErr(e?.message ?? '로딩 실패');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <>
      <section className="label-l p-m shadow-sm">
        <p className="text-[#464a4d]">
          기프티콘
          <span className="text-[#25a36a] fw-700"> {countAvailable}장</span>
        </p>
      </section>
      <div className="mx-auto w-full max-w-[420px]">
        <GiftCarousel
          items={cards}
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
