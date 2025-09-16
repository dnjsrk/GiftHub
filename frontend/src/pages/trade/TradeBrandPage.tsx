// pages/trade/TradeBrandPage.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom"; 
import DropdownFilter from "@/components/common/DropdownFilter";
import TradeGifticonItem from "@/components/trade/TradeGifticonItem";
import { fetchPostsByBrand, type PostSummaryWire } from "@/api/trade";
import { brandsMock } from "@/mocks/h_data";

const OPTIONS = ["최신순","추천순","가격순","임박순"] as const;

function TradeBrandPage() {
  const { brandNo } = useParams<{ brandNo: string }>();
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();

  const queryToIndex = (s: string | null) =>
    s === "recommended" ? 1 : s === "price" ? 2 : s === "expire" ? 3 : 0;
  const indexToQuery = (i: number) =>
    i === 1 ? "recommended" : i === 2 ? "price" : i === 3 ? "expire" : "latest";

  const [selectedIdx, setSelectedIdx] = useState<number>(queryToIndex(sp.get("sort")));

  const [raw, setRaw] = useState<PostSummaryWire[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!brandNo) return;
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setErr(null);
        const items = await fetchPostsByBrand(Number(brandNo));
        if (alive) setRaw(items);
      } catch (e: any) {
        if (alive) setErr(e?.message ?? "목록을 불러오지 못했습니다.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [brandNo]);

  useEffect(() => {
    setSp(prev => {
      const next = new URLSearchParams(prev);
      next.set("sort", indexToQuery(selectedIdx));
      return next;
    }, { replace: true });
  }, [selectedIdx, setSp]);

  const sorted = useMemo(() => {
    const arr = [...raw];
    switch (selectedIdx) {
      case 0:
        return arr.sort((a,b) => +new Date(b.created_at) - +new Date(a.created_at));
      case 1: {
        const disc = (x: PostSummaryWire) =>
          x.discount_rate ?? (x.menu_price > 0 ? (x.menu_price - x.post_price) / x.menu_price : 0);
        return arr.sort((a,b) => {
          const d = disc(b) - disc(a);
          if (d) return d;
          return +new Date(b.created_at) - +new Date(a.created_at);
        });
      }
      case 2:
        return arr.sort((a,b) => (a.post_price ?? 0) - (b.post_price ?? 0));
      case 3:
        return arr.sort((a,b) =>
          +(new Date(a.expire_at ?? a.created_at)) - +(new Date(b.expire_at ?? b.created_at))
        );
      default:
        return arr;
    }
  }, [raw, selectedIdx]);

  const brandName = useMemo(() => {
    const fromItems = raw[0]?.brand_name;
    if (fromItems) return fromItems;
    const id = Number(brandNo);
    return brandsMock.find(b => b.id === id)?.name ?? "브랜드 상품";
  }, [raw, brandNo]);

  return (
    <div className="bg-white">
      <div className="sticky top-0 z-10 bg-white">
        <div className="h-12 px-4 flex items-center justify-between">
          <h1 className="text-base font-semibold">{brandName}</h1>
          <DropdownFilter
            placement="right"
            options={OPTIONS}
            defaultValue={OPTIONS[selectedIdx]}
            onChangeIndex={setSelectedIdx}
          />
        </div>
      </div>

      <section className="px-4 pb-24">
        {loading && (
          <div className="space-y-3 py-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-zinc-50 animate-pulse" />
            ))}
          </div>
        )}

        {err && !loading && <p className="text-sm text-red-500 py-4">{err}</p>}

        {!loading && !err && sorted.length === 0 && (
          <p className="text-sm text-zinc-400 py-4">표시할 상품이 없습니다.</p>
        )}

        {!loading && !err && (
          <div className="space-y-3">
            {sorted.map((item) => (
              <TradeGifticonItem
                key={item.post_id}                        
                item={item}
                subInfoMode="expiry"                         // 브랜드 페이지 - 유효기간 노출
                onClick={() => nav(`/trade/post/${item.post_id}`)} // 상세로 이동
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default TradeBrandPage;
