import MyGifticonItem from '@/components/common/MyGifticonItem';
import React, { useEffect, useRef, useState } from 'react';
import WalletStatus from '@/components/wallet/WalletStatus';
import {
  fetchMyGifticons,
  type GifticonStatus,
  type MyGifticonsWire,
} from '@/api/wallet';
import placeholder from '../assets/item/americano.png';

const STATUS_LIST = ['available', 'for_sale', 'used'] as const;
type Status = (typeof STATUS_LIST)[number];

const WalletMainPage = () => {
  const [selected, setSelected] = useState<Status>('available');

  const [items, setItems] = useState<MyGifticonsWire[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  // 스크롤 박스 & 센티널
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // StrictMode 요청 경쟁 방지용
  const reqIdRef = useRef(0); // 마지막으로 시작한 요청 id

  // 최신 상태를 IO 콜백에서 볼 수 있게 보조 ref
  const loadingRef = useRef(loading);
  const hasMoreRef = useRef(hasMore);
  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);
  useEffect(() => {
    hasMoreRef.current = hasMore;
  }, [hasMore]);

  // 초기 로딩 동안 IO를 막기 위한 플래그
  const firstLoadingRef = useRef(false);

  // 실제 데이터 로더
  const loadMore = async (first = false) => {
    // 공통 가드
    if (loadingRef.current || !hasMoreRef.current) return;

    setLoading(true);
    if (first) firstLoadingRef.current = true;

    const myReqId = ++reqIdRef.current;
    try {
      const {
        items: page,
        nextCursor,
        hasMore: more,
      } = await fetchMyGifticons({
        status: selected as GifticonStatus,
        cursor: first ? null : cursor,
        limit: 10,
      });

      console.log(
        '[UI] append',
        page.map((p) => p.id),
        { nextCursor, more },
      );
      // 최신 요청만 반영
      if (myReqId !== reqIdRef.current) return;

      setItems((prev) => [...prev, ...page]);
      setCursor(nextCursor);
      setHasMore(more);
    } finally {
      if (myReqId === reqIdRef.current) setLoading(false);
      if (first) firstLoadingRef.current = false;
    }
  };

  // 탭이 바뀌면 "그 탭의 첫 페이지"부터
  useEffect(() => {
    // 탭 전환 useEffect 안에서, 상태 초기화 직전에:
    reqIdRef.current++; // 이전 요청 무효화

    // 상태 초기화
    setItems([]);
    setCursor(null);
    setHasMore(true);
    setLoading(false);

    if (scrollRef.current) scrollRef.current.scrollTop = 0;

    // 바로 1회 호출 (락 없이)
    void loadMore(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  // 무한 스크롤 (스크롤 컨테이너 기준)
  useEffect(() => {
    if (!scrollRef.current || !sentinelRef.current) return;
    const root = scrollRef.current;

    const io = new IntersectionObserver(
      (entries) => {
        // 첫 페이지 로딩 중엔 무시 (중복 호출 방지)
        if (firstLoadingRef.current || loading || !hasMore) return;

        entries.forEach((e) => {
          if (e.isIntersecting) void loadMore();
        });
      },
      { root, rootMargin: '140px 0px' }, // 여유롭게 당겨서 로드
    );

    io.observe(sentinelRef.current);
    return () => io.disconnect();
  }, [cursor, hasMore, loading, selected]);

  const canUse = selected === 'available' ? items.length : 0;

  return (
    <section className="">
      <p className="title-3 p-m">
        사용 가능한 기프티콘이 {canUse}개 남아있어요.
      </p>
      <div className="flex justify-between px-[7px] gap-[8px] h-[30px] mb-[10px]">
        <WalletStatus
          children="사용가능"
          selected={selected === 'available'}
          onClick={() => setSelected('available')}
        />

        <WalletStatus
          children="판매중"
          selected={selected === 'for_sale'}
          onClick={() => setSelected('for_sale')}
        />

        <WalletStatus
          children="사용완료"
          selected={selected === 'used'}
          onClick={() => setSelected('used')}
        />
      </div>
      <div className="h-[700px] overflow-y-scroll" ref={scrollRef}>
        <div className="pl-[24px] grid grid-cols-2 gap-[16px]">
          {items.map((g) => {
            const src = g.image_url.startsWith('s3://')
              ? placeholder
              : g.image_url;
            return (
              <MyGifticonItem
                key={g.id}
                brand={g.brand}
                product={g.title}
                expireDate={g.expires_at}
                imageUrl={src}
                onClick={() => {}}
              />
            );
          })}

          {/* 로딩/더 없음 표시 & 센티널 */}
          <div className="col-span-2 flex flex-col items-center justify-center py-4">
            <div ref={sentinelRef} />
            {loading && <div className="text-3">불러오는 중…</div>}
            {!hasMore && items.length > 0 && (
              <div className="text-3">마지막입니다</div>
            )}
            {!loading && items.length === 0 && (
              <div className="text-3">보유중인 기프티콘이 없습니다</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WalletMainPage;
