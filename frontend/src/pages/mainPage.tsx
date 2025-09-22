import React, { useEffect, useState } from 'react';
import GiftCarousel from '@/components/main/GiftCarousel';
import { fetchMyGifticonCounts, fetchMyGifticons } from '@/api/wallet';
// 내 기프티콘 사용처리 하는 API 신규제작 필요

import type { MyGifticonsWire } from '@/api/wallet';
import { useNavigate } from 'react-router-dom';
type CarouselItem = {
  id: number;
  name: string;
  price?: number;
  imageUrl?: string;
  barcode?: string;
};

// export type GiftCard = {
//   id: number;
//   image_url: string;
//   brand: string;
//   title: string;
//   expires_at: string;
//   post_id: number | null;
// };

// export type MyGifticonCountsWire = {
//   available: number;
//   for_sale: number;
//   used: number;
// };

const MainPage = () => {
  const [countAvailable, setCountAvailable] = useState(0);
  const [cards, setCards] = useState<CarouselItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const nav = useNavigate();


  // 보관함 응답 → 캐러셀 아이템으로 매핑
  const toCarouselItem = (g: MyGifticonsWire): CarouselItem => ({
    id: g.id,
    name: g.title, // title을 표시명으로
    price: 0, // 가격 데이터가 없으니 0(또는 숨기려면 GiftCarousel에 optional 처리 권장)
    imageUrl: g.image_url,
    barcode: `GH-${String(g.id).padStart(8, '0')}`, // 임시 바코드(없으면 컴포넌트 optional 처리 추천)
  });

  const load = async () => {
    setLoading(true);
    setErr(null);
    try {
      const [counts, list] = await Promise.all([
        fetchMyGifticonCounts(),
        fetchMyGifticons({ status: 'available', limit: 5 }), // 최대 5개만
      ]);
      setCountAvailable(counts.available);
      setCards(list.items.map(toCarouselItem));
    } catch (e: any) {
      setErr(e?.message ?? '로딩 실패');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let dead = false;
    (async () => {
      await load();
      if (dead) return;
    })();
    return () => {
      dead = true;
    };
  }, []);

  const handleUse = async (card: CarouselItem) => {
    if (!window.confirm('정말 사용완료 처리 하시겠습니까?')) return;

    try {
      // 아직 API가 없으면 아래 호출을 주석 처리하고 setState만 해도 됨
      // await markGifticonUsed(card.id);

      // UI 즉시 반영: 현재 리스트에서 제거
      setCards(prev => prev.filter(c => c.id !== card.id));
      // 카운트도 감소
      setCountAvailable(v => Math.max(0, v - 1));

      // (선택) 서버의 진짜 상태와 동기화하고 싶으면 다시 리로드
      // await load();
    } catch (e: any) {
      alert(e?.message ?? '사용완료 처리에 실패했습니다.');
    }
  };

  if (loading) return <div className="p-4">로딩 중…</div>;
  if (err) return <div className="p-4 text-red-500">{err}</div>;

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
          onUse={handleUse}
          onEndReach={() => (
            // 캐러셀을 끝까지 오른쪽으로 넘겼을 때 보관함으로 이동
            nav('/wallet')
          )}  
        />
      </div>
    </>
  );
};

export default MainPage;
