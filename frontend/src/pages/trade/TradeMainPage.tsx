import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useLayoutEffect,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchPosts, type PostListItem, type SortMode } from '@/api/trade';
import Brands from '@/components/trade/Brands';
import TradeGifticonItem from '@/components/trade/TradeGifticonItem';
import { Plus } from 'lucide-react';

const PAGE_LIMIT = 10;

export default function TradeMainPage() {
  const [cursor, setCursor] = useState<string | null>(null);
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // 무한 스크롤
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const nav = useNavigate();

  const brandsRef = useRef<HTMLDivElement | null>(null);
  const feedRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // 1) 첫 페이지 로드
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setErr(null);
        const res = await fetchPosts({
          sortMode: 'LATEST' as SortMode,
          limit: PAGE_LIMIT,
        });
        if (!alive) return;
        setPosts(res.items);
        setCursor(res.cursor ?? null);
        setHasMore(Boolean(res.cursor));
      } catch (e: any) {
        if (alive) setErr(e?.message ?? '목록을 불러오지 못했습니다.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // 2) 다음 페이지
  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      const res = await fetchPosts({
        sortMode: 'LATEST',
        limit: PAGE_LIMIT,
        cursor,
      });
      setPosts((prev) => prev.concat(res.items));
      setCursor(res.cursor ?? null);
      setHasMore(Boolean(res.cursor));
    } catch (e) {
      console.warn('loadMore error:', e);
    } finally {
      setIsLoadingMore(false);
    }
  }, [cursor, hasMore, isLoadingMore]);

  // 3) 피드 영역만 스크롤: IntersectionObserver root를 피드 컨테이너로!
  useEffect(() => {
    const rootEl = feedRef.current;
    const sentEl = sentinelRef.current;
    if (!rootEl || !sentEl) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { root: rootEl, rootMargin: '300px', threshold: 0 },
    );

    io.observe(sentEl);
    return () => io.disconnect();
  }, [loadMore]);

  // 4) 피드 컨테이너 높이 계산: 100dvh - (브랜드 영역 높이) - (푸터 높이)
  //    푸터 높이는 AppLayout에서 CSS 변수 --footer-h 로 노출했다고 가정
  const [feedHeight, setFeedHeight] = useState<string>('auto');
  useLayoutEffect(() => {
    const measure = () => {
      const brandsH = brandsRef.current?.getBoundingClientRect().height ?? 0;
      // safe-area + 여유 24px 포함해서 하단 패딩을 주고 싶으면 feed 내부에 padding-bottom으로 처리해도 됨
      setFeedHeight(`calc(100dvh - ${brandsH}px - var(--footer-h, 0px))`);
    };
    measure();
    // 리사이즈/폰 회전에 대응
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const handleClick = (item: PostListItem) => {
    if (item.postId) nav(`/trade/post/${item.postId}`);
    else
      alert(
        '해당 항목은 상세 이동을 지원하지 않습니다. (목록 응답에 post_id 미포함)',
      );
  };

  return (
    <div className="bg-white min-h-screen">
      {/* 상단: 브랜드 영역 (스크롤 컨테이너 밖에 둬야 sticky/고정처럼 보임) */}
      <section aria-label="브랜드 선택 바" ref={brandsRef}>
        <Brands />
      </section>

      {/* 하단: 피드 영역 (여기만 스크롤) */}
      <section
        ref={feedRef}
        className="px-4 overflow-auto no-scrollbar"
        style={{
          height: feedHeight, // calc(100dvh - 브랜드높이 - footer)
          paddingBottom: 'calc(var(--footer-h, 0px) + 24px)', // 고정 푸터 가림 방지
          WebkitOverflowScrolling: 'touch', // iOS 부드러운 스크롤
        }}
      >
        {loading && (
          <div className="space-y-3 py-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-2xl border bg-zinc-50 animate-pulse"
              />
            ))}
          </div>
        )}

        {err && !loading && <p className="text-sm text-red-500 py-4">{err}</p>}

        {!loading && !err && posts.length === 0 && (
          <p className="text-sm text-zinc-400 py-4">표시할 상품이 없습니다.</p>
        )}

        {!loading && !err && (
          <>
            <div className="space-y-3">
              {posts.map((item, idx) => (
                <TradeGifticonItem
                  key={
                    item.postId ??
                    `${item.menuImageUrl}-${item.menuName}-${idx}`
                  }
                  item={item}
                  subInfoMode="brand"
                  onClick={() => handleClick(item)}
                  className={!item.postId ? 'opacity-90' : ''}
                />
              ))}
            </div>

            {(hasMore || isLoadingMore) && (
              <div
                ref={sentinelRef}
                className="py-6 text-center text-xs text-zinc-400"
              >
                {isLoadingMore ? '불러오는 중...' : '아래로 당기면 더 보기'}
              </div>
            )}
          </>
        )}
      </section>
      <button
        type="button"
        onClick={() => nav('/trade/regist')}
        className="fixed bottom-[100px] right-6 z-50
             flex items-center justify-center
             w-14 h-14
             bg-[var(--primary)] 
             radius-m"
      >
        <Plus size={24} className="text-white" />
      </button>
    </div>
  );
}
