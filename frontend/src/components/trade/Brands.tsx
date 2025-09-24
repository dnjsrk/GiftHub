import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { fetchBrands, type BrandWire } from '@/api/trade';

type Props = {
  className?: string;
  /** 상단 고정 on/off (기본 true) */
  sticky?: boolean;
  /** 헤더 높이 + 노치 반영해서 오프셋(px or calc) */
  stickyTop?: string;
};

function Brands({
  className = '',
  sticky = true,
  stickyTop = 'calc(env(safe-area-inset-top) + 56px)', 
}: Props) {
  const nav = useNavigate();
  const [brands, setBrands] = useState<BrandWire[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchBrands();
        setBrands(data);
      } catch (e: any) {
        setErr(e?.message ?? '브랜드를 불러오지 못했습니다.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!q.trim()) return brands;
    const s = q.trim().toLowerCase();
    return brands.filter((b) => b.name.toLowerCase().includes(s));
  }, [brands, q]);

  return (
    <section
      className={[
        // 검색창 + 브랜드 그리드 전체를 sticky
        sticky ? 'sticky z-40 bg-white' : '',
        'px-4 pt-3 pb-2',
        className,
      ].join(' ')}
      style={sticky ? { top: stickyTop } : undefined}
    >
      {/* 검색 */}
      <label className="relative block mb-3">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2"
          size={18}
        />
        <input
          type="search"
          placeholder="검색어를 입력해주세요"
          className="w-full h-10 pl-10 pr-3 rounded-xl border border-zinc-200 text-sm placeholder:text-zinc-400 focus:ring-2 focus:ring-emerald-300"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          // 검색 페이지로 이동하려면:
          readOnly
          onFocus={() => nav('/trade/search')}
          onClick={() => nav('/trade/search')}
        />
      </label>

      {/* 목록 */}
      {loading && (
        <div className="grid gap-x-6 gap-y-5 [grid-template-columns:repeat(auto-fit,minmax(4rem,1fr))]">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="w-16 mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-zinc-100 animate-pulse" />
              <div className="h-3 mt-1 rounded bg-zinc-100 animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {err && !loading && <p className="text-sm text-red-500">{err}</p>}

      {!loading && !err && (
        <div className="grid gap-x-6 gap-y-5 justify-items-center [grid-template-columns:repeat(auto-fit,minmax(4rem,1fr))]">
          {filtered.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                console.log('[brand/click]', b.id, b.name);
                nav(`/trade/brand/${b.id}`, { state: { brandId: b.id, brandName: b.name }})}}
              className="w-16"
              aria-label={`${b.name}로 이동`}
              title={b.name}
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 ring-1 ring-emerald-100 grid place-items-center overflow-hidden shadow-sm">
                <img
                  src={b.logo_url}
                  alt={b.name}
                  className="w-10 h-10 object-contain"
                />
              </div>
              <p className="mt-1 text-[11px] text-center text-zinc-600 truncate">
                {b.name}
              </p>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="text-sm text-zinc-400 col-span-full">
              검색 결과가 없습니다.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default Brands;
