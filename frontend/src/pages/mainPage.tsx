import React, { useEffect, useState } from 'react';
import GiftCarousel from '@/components/main/GiftCarousel';
import { fetchMyGifticonCounts, fetchMyGifticons } from '@/api/wallet';
import type { MyGifticonsWire } from '@/api/wallet';
import { useNavigate } from 'react-router-dom';
import { parseKRWFromTitle } from '@/utils/money';
import { getBalance, upsertBalance, removeBalance, deduct } from '@/utils/balanceStore';

type CarouselItem = {
  gifticonId: number;
  name: string;
  price?: number;        // face value (원권일 때만)
  remain?: number;       // 저장된 잔액(있으면 표시에 사용)
  imageUrl?: string;
  barcode?: string;
};

const MainPage = () => {
  const [countAvailable, setCountAvailable] = useState(0);
  const [cards, setCards] = useState<CarouselItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const nav = useNavigate();


  // 보관함 응답 → 캐러셀 아이템으로 매핑
  const toCarouselItem = (g: MyGifticonsWire): CarouselItem => {
    // ⚠️ 실제 키 이름 확인: 아래 두 줄은 샘플에 맞게 교체
    const id = g.gifticon_Id;           // <-- 필수
    const imageUrl = g.imageUrl;       // <-- 필수 (백엔드 스키마에 맞춰 주세요)

    const face = parseKRWFromTitle(g.title); // 파싱 성공이면 금액권
    const saved = getBalance(id);
    if (!saved && face) upsertBalance(id, face); // 초기화(잔액=face)

    const remain = saved?.remain ?? face ?? undefined;
    const price  = face ?? undefined;

    return {
      id,
      name: g.title,
      price,
      remain,
      imageUrl,
      barcode: `GH-${String(id).padStart(8, '0')}`,
    };
  };

  const load = async () => {
    setLoading(true);
    setErr(null);
    try {
      const [counts, list] = await Promise.all([
        fetchMyGifticonCounts(),
        fetchMyGifticons({ status: 'available', limit: 10 }), // 최대 5개만
      ]);
      setCountAvailable(counts.available);
      setCards(list.items.map(toCarouselItem));
    } catch (e: any) {
      setErr(e?.message ?? '로딩 실패');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  // useEffect(() => {
  //   let dead = false;
  //   (async () => {
  //     await load();
  //     if (dead) return;
  //   })();
  //   return () => {
  //     dead = true;
  //   };
  // }, []);

  const handleUse = async (card: CarouselItem) => {
    // 원권이 아닌 일반 기프티콘: 그냥 사용 완료 처리
    if (!card.price) {
      if (!window.confirm('정말 사용완료 처리 하시겠습니까?')) return;
      // remove balance entry just in case
      removeBalance(card.id);
      setCards(prev => prev.filter(c => c.id !== card.id));
      setCountAvailable(v => Math.max(0, v - 1));
      return;
  };

    // 원권(금액형): 금액 차감 입력 받기
    const currentRemain = card.remain ?? card.price;
    const used = window.prompt(`얼마를 사용했나요? (잔액: ${currentRemain.toLocaleString()}원)`, '');
    if (used == null) return; // 취소
    const usedNum = Number(String(used).replace(/[^\d]/g, ''));
    if (!Number.isFinite(usedNum) || usedNum <= 0) {
      alert('올바른 금액을 입력해 주세요.');
      return;
    }

    // 저장소 차감
    const next = deduct(card.id, usedNum) ??
                 (upsertBalance(card.id, card.price, currentRemain), deduct(card.id, usedNum));

    if (!next) return; // 안전망

    if (next.remain <= 0) {
      if (window.confirm('잔액이 0원이 되어 사용완료 처리합니다. 계속할까요?')) {
        removeBalance(card.id);
        setCards(prev => prev.filter(c => c.id !== card.id));
        setCountAvailable(v => Math.max(0, v - 1));
      }
    } else {
      setCards(prev => prev.map(c => c.id === card.id ? { ...c, remain: next.remain } : c));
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
