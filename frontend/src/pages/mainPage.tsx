// MainPage.tsx
import React, { useEffect, useState } from 'react';
import GiftCarousel from '@/components/main/GiftCarousel';
import { fetchMyGifticonCounts, fetchMyGifticons, markGifticonUsed } from '@/api/wallet';
import type { MyGifticonsWire } from '@/api/wallet';
import { useNavigate } from 'react-router-dom';
import { parseKRWFromTitle } from '@/utils/money';
import { getBalance, upsertBalance, removeBalance, deduct } from '@/utils/balanceStore';
import QuickGiftModal from '@/components/main/QuickGiftModal';

type CarouselItem = {
  id: number;                 // ← 캐러셀이 쓰는 표준 키
  name: string;
  price?: number;             // face value(금액권일 때만)
  remain?: number;            // 저장된 잔액(있으면 표시)
  imageUrl?: string;
  barcode?: string;
};

const MainPage = () => {
  const [countAvailable, setCountAvailable] = useState(0);
  const [cards, setCards] = useState<CarouselItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const nav = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [target, setTarget] = useState<CarouselItem | null>(null); // 모달 창이 뜰 선택된 아이템

  const openUse = (card: CarouselItem) => {
    setTarget(card);
    setModalOpen(true);
  };

  const handleUpdated = async (nextRemain: number) => {
    if (nextRemain > 0) {
      // 부분 사용 → 잔액만 갱신
      setCards(prev => prev.map(c => c.id === target!.id ? { ...c, remain: nextRemain } : c));
    } else {
      // 전액/일반 사용 → 서버와 동기화
      await load(); // 또는 리스트에서 제거 + 카운트-1
    }
  };

  // API → 캐러셀 아이템으로 정규화
  const toCarouselItem = (g: MyGifticonsWire): CarouselItem => {
    const id = g.gifticon_id;
    const imageUrl = g.image_url;

    const face = parseKRWFromTitle(g.title); // 성공 시 금액권
    const saved = getBalance(id);
    if (!saved && face) upsertBalance(id, face);        // 초기화(잔액=face)

    const remain = saved?.remain ?? face ?? undefined;  // 표시용 잔액
    const price  = face ?? undefined;                   // 표시/초기화용 face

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
        fetchMyGifticons({ status: 'available', limit: 10 }),
      ]);
      console.log(list);
      setCountAvailable(counts.available);
      setCards(list.items.map(toCarouselItem));
    } catch (e: any) {
      setErr(e?.message ?? '로딩 실패');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleUse = async (card: CarouselItem) => {
    // ── 일반권
    if (!card.price) {
      if (!window.confirm('정말 사용완료 처리 하시겠습니까?')) return;

      // 낙관적 UI
      const prevCards = cards;
      setCards(prev => prev.filter(c => c.id !== card.id));
      setCountAvailable(v => Math.max(0, v - 1));

      try {
        await markGifticonUsed(card.id);
        removeBalance(card.id);       // 혹시 남아있을 잔액 로컬 정리
        await load();                 // ✅ 서버 데이터로 재동기화
      } catch (e: any) {
        // 롤백
        setCards(prevCards);
        setCountAvailable(v => v + 1);
        alert(e?.message ?? '사용 처리에 실패했어요.');
      }
    return;
  }

    // 금액권: 차감
    const currentRemain = card.remain ?? card.price;
    const used = window.prompt(
      `얼마를 사용했나요? (잔액: ${currentRemain.toLocaleString()}원)`,
      ''
    );
    if (used == null) return;
    const usedNum = Number(String(used).replace(/[^\d]/g, ''));
    if (!Number.isFinite(usedNum) || usedNum <= 0) {
      alert('올바른 금액을 입력해 주세요.');
      return;
    }

    // 저장소 차감(없으면 초기화 후 차감)
    const next =
      deduct(card.id, usedNum) ??
      (upsertBalance(card.id, card.price, currentRemain), deduct(card.id, usedNum));

    if (!next) return;

    // 잔액 > 0 → 로컬 UI 업데이트만
    if (next.remain > 0) {
      setCards(prev =>
        prev.map(c => (c.id === card.id ? { ...c, remain: next.remain } : c))
      );
      return;
    }

    // 잔액 == 0 → 서버에 사용 처리
    if (window.confirm('잔액이 0원이 되어 사용완료(판매완료) 처리합니다. 계속할까요?')) {
      // 낙관적 UI 반영
      const prevCards = cards;
      setCards(prev => prev.filter(c => c.id !== card.id));
      setCountAvailable(v => Math.max(0, v - 1));

      try {
        await markGifticonUsed(card.id);   // 서버 상태: for_sale
        removeBalance(card.id);            // 로컬 잔액 스토어 정리
        await load(); 
      } catch (e: any) {
        // 롤백
        setCards(prevCards);
        setCountAvailable(v => v + 1);
        alert(e?.message ?? '사용 처리에 실패했어요.');
      }
    } else {
      // 취소 시 로컬 잔액 UI만 반영(차감 결과는 유지)
      setCards(prev =>
        prev.map(c => (c.id === card.id ? { ...c, remain: next.remain } : c))
      );
    }
  };

  if (loading) return <div className="p-4">로딩 중…</div>;
  if (err) return <div className="p-4 text-red-500">{err}</div>;

  return (
    <>
      <section className="label-l p-m shadow-sm">
        <p className="text-[#464a4d]">
          기프티콘 <span className="text-[#25a36a] fw-700"> {countAvailable}장</span>
        </p>
      </section>

      <div className="mx-auto w-full max-w-[420px]">
        <GiftCarousel
          items={cards}
          onUse={openUse}
          onEndReach={() => nav('/wallet')}
        />

        {target && (
        <QuickGiftModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          gift={{
            id: target.id,
            title: target.name,
            imageUrl: target.imageUrl,
            face: target.price,
            remain: target.remain,
          }}
          onUpdated={handleUpdated}
        />
      )}
      </div>
    </>
  );
};

export default MainPage;
