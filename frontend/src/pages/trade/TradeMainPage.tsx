// src/pages/trade/TradeMainPage.tsx
import React, { useEffect, useState } from "react";
import { fetchPosts, type PostSummaryWire } from "@/api/trade";
import Brands from "@/components/trade/Brands";
import TradeGifticonItem from "@/components/trade/TradeGifticonItem";

function TradeMainPage() {
  const [posts, setPosts] = useState<PostSummaryWire[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // 메인: 추천/랜덤 목록 로드
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const items = await fetchPosts();
        if (alive) setPosts(items);
      } catch (e: any) {
        if (alive) setErr(e?.message ?? "목록을 불러오지 못했습니다.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  return (
    // 페이지 쪽에는 별도 스크롤 컨테이너 만들지 않음
    // (AppLayout의 <main class="overflow-y-auto"> 한 군데만 스크롤)
    <div className="bg-white">
      <Brands />

      {/* 추천 리스트 */}
      <section className="px-4 pb-24">
        {loading && (
          <div className="space-y-3 py-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl border bg-zinc-50 animate-pulse" />
            ))}
          </div>
        )}

        {err && !loading && (
          <p className="text-sm text-red-500 py-4">{err}</p>
        )}

        {!loading && !err && posts.length === 0 && (
          <p className="text-sm text-zinc-400 py-4">표시할 상품이 없습니다.</p>
        )}

        {!loading && !err && (
          <div className="space-y-3">
            {posts.map((item, idx) => (
              <TradeGifticonItem
                key={idx}              
                item={item}
                subInfoMode="brand"   // 메인 페이지에서는 브랜드명 노출
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default TradeMainPage;
