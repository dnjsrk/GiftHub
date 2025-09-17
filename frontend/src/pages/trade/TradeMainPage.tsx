import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";   
import { fetchPosts, type PostSummaryWire } from "@/api/trade";
import Brands from "@/components/trade/Brands";
import TradeGifticonItem from "@/components/trade/TradeGifticonItem";

function TradeMainPage() {
  const [posts, setPosts] = useState<PostSummaryWire[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const nav = useNavigate();   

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
    return () => {
      alive = false;
    };
  }, []);

  return (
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
            {posts.map((item) => (
              <TradeGifticonItem
                key={item.post_id}
                item={item}
                subInfoMode="brand"   
                onClick={() => nav(`/trade/post/${item.post_id}`)} 
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default TradeMainPage;
