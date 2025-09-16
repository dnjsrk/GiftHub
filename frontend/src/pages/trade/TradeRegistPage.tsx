import React, { useEffect, useMemo, useState } from 'react';
import Button from '@/components/common/Button';
import Accordion from '@/components/trade/Accordion';
import PriceChart from '@/components/trade/PriceChart';

// 보관함 -> 판매 등록/수정 이동 시 사용
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import {
  fetchSingleTradeDetail,
  type MyGifticonsWire,
  type GifticonStatus,
} from '@/api/wallet';

type LocationState = {
  gifticon?: MyGifticonsWire;
  from?: GifticonStatus; // 'available' | 'for_sale' | 'used'
};
// 보관함 -> 판매 등록/수정 이동 시 사용

const TradeRegistPage: React.FC = () => {
  const [aiHelp, setAiHelp] = useState(false);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');

  // 보관함 -> 판매 등록/수정 이동 시 사용
  const nav = useNavigate();
  const { state } = useLocation() as { state?: LocationState };
  const { postId } = useParams(); // 수정 모드면 존재

  const mode: 'create' | 'edit' = postId ? 'edit' : 'create';
  const [imageUrl, setImageUrl] = useState(''); // available: gifticon.image_url, edit: detail.menu_image_url
  const [loading, setLoading] = useState(mode === 'edit'); // 수정 모드면 true로 시작
  const [error, setError] = useState<string | null>(null);

  const gifticon = state?.gifticon;
  const from = state?.from;

  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      try {
        if (mode === 'edit') {
          // 수정: 서버에서 상세 조회
          const idNum = Number(postId);
          if (Number.isNaN(idNum)) {
            setError('잘못된 게시글 ID입니다.');
            return;
          }
          const detail = await fetchSingleTradeDetail(idNum);
          if (cancelled) return;

          setTitle(detail.menu_name ?? '');
          setPrice(detail.post_price != null ? String(detail.post_price) : '');
          setImageUrl(detail.menu_image_url ?? '');
        } else {
          // 등록: location.state에 실려온 기프티콘으로 기본값 설정 (직접 접근 시 state가 없을 수도 있음)
          if (!gifticon) {
            // 직접 진입했다면 최소한 뒤로 보내거나, 빈 폼으로 진행해도 됨
            setTitle('');
            setPrice('');
            setImageUrl('');
          } else {
            setTitle(gifticon.title ?? '');
            setPrice(''); // 등록은 아직 가격 없음
            setImageUrl(gifticon.image_url ?? '');
          }
        }
      } catch (e: any) {
        setError(e?.message ?? '로딩 중 오류가 발생했습니다.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void boot();
    return () => {
      cancelled = true;
    };
  }, [mode, postId, gifticon]);

  const canSubmit = useMemo(() => {
    // 최소 검증 예시: 제목/가격/이미지
    if (!title.trim()) return false;
    if (!imageUrl.trim()) return false;
    const n = Number(price);
    if (Number.isNaN(n) || n <= 0) return false;
    return true;
  }, [title, price, imageUrl]);

  const onSubmit = async () => {
    // 등록/수정 공통 제출 핸들러(실제 API는 아직이니 스켈레톤)
    // mode === 'create' ? POST /api/posts : PATCH /api/posts/:postId
    alert(`${mode === 'create' ? '등록' : '수정'} 요청: ${title} / ${price}`);
    // 성공 후 이동하고 싶으면 nav(-1) 또는 상세로 이동
  };

  if (loading) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-[390px] bg-white p-4">
        로딩 중…
      </div>
    );
  }
  if (error) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-[390px] bg-white p-4">
        오류: {error}
        <div className="mt-4">
          <Button variant="tertiary" onClick={() => nav(-1)}>
            돌아가기
          </Button>
        </div>
      </div>
    );
  }
  // 보관함 -> 판매 등록/수정 이동 시 사용

  return (
    <div className="mx-auto min-h-screen w-full max-w-[390px] bg-white">
      <main className="space-y-6 p-4">
        {/* AI 도움 받기 */}
        <div className="flex items-center justify-between radius-l border border-[var(--primary)] px-4 py-2">
          <span className="text-1">AI 도움 받기</span>
          <button
            type="button"
            role="switch"
            aria-checked={aiHelp}
            onClick={() => setAiHelp((v) => !v)}
            className={`relative h-[30px] w-[50px] rounded-full transition-colors ${
              aiHelp ? 'bg-[var(--primary)]' : 'bg-gray-400'
            }`}
          >
            <span
              className={`absolute top-1/2 h-[26px] w-[26px] -translate-y-1/2 rounded-full border border-[#E8EEF2] bg-white transition-all ${
                aiHelp ? 'left-[22px]' : 'left-[2px]'
              }`}
            />
          </button>
        </div>

        {/* 판매 물건 이미지 업로드 */}
        <section className="space-y-2 flex flex-col">
          {/* 원본 */}
          {/* <label className=" text-[12px] text-black/90">판매 물건</label> */}
          <label className=" text-[12px] text-black/90">
            {mode === 'edit' ? '판매 물건(수정)' : '판매 물건(등록)'}
          </label>
          <div className="m-3 radius-s p-2 inline-block">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="상품 이미지"
                className="h-[200px] w-[200px] object-cover radius-s"
              />
            ) : (
              <button className="grid h-[60px] w-[60px] place-content-center radius-s border border-[var(--divider-1)] bg-[var(--green-50)]">
                <svg width="24" height="24" viewBox="0 0 24 24">
                  <path
                    d="M12 5v14M5 12h14"
                    stroke="#464A4D"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* 원본 */}
          {/* <button className="grid h-[60px] w-[60px] place-content-center radius-s border border-[var(--divider-1)] bg-[var(--green-50)] m-3">
            <svg width="24" height="24" viewBox="0 0 24 24">
              <path
                d="M12 5v14M5 12h14"
                stroke="#464A4D"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button> */}
        </section>

        {/* 제목 입력 */}
        <section className="space-y-2">
          <label className="block text-[12px] text-black/90">제목</label>
          <div className="radius-l border border-[var(--divider-2)] px-3 py-2">
            {/* input 영역에 대해 selected === 'available' 일 경우 prop로 넘겨받은 title:string or selected === 'for_sale'일 경우 호출해서 받은 menu_name: string을 value값으로 넣어줌 */}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="제목을 입력해주세요"
              className="w-full bg-transparent text-[16px] leading-6 placeholder:text-[#757B80] focus:outline-none"
            />
          </div>
        </section>

        {/* 가격 입력 */}
        <section className="space-y-2">
          <label className="block text-[12px] text-black/90">가격</label>
          <div className="radius-l border border-[var(--divider-2)] px-3 py-2">
            {/* input 영역에 대해 selected === 'for_sale'일 경우 호출해서 받은 post_price:number값을 value값으로 넣어줌 */}
            <input
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="가격을 입력해주세요"
              className="w-full bg-transparent text-[16px] placeholder:text-[var(--text-3)] focus:outline-none"
            />
          </div>
        </section>

        {/* 시세보기 */}
        <section className="mt-10">
          <Accordion defaultOpen className="mt-2">
            {/* 상단 현재가/날짜 */}
            <div className="mb-2">
              <div className="text-[14px] text-[var(--text-3)]">2025.09.09</div>
              <div className="title-3 text-[var(--primary)]">3,800</div>
            </div>

            {/* 구분선 */}
            <div className="my-3 h-px w-full bg-[var(--divider-1)]" />

            {/* 차트 */}
            <PriceChart />
          </Accordion>
        </section>
      </main>

      {/* 하단 버튼 */}
      <div className="flex gap-6 justify-center mt-6">
        <Button variant="tertiary" size="l" className="w-[160px]">
          임시저장
        </Button>
        {/* <Button variant="primary" size="l" className="w-[160px]">
          즉시구매
        </Button> */}
        <Button
          variant="primary"
          size="l"
          className="w-[160px]"
          disabled={!canSubmit}
          onClick={onSubmit}
        >
          {mode === 'edit' ? '수정하기' : '등록하기'}
        </Button>
      </div>
    </div>
  );
};

export default TradeRegistPage;
