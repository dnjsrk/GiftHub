import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Button from "@/components/common/Button";
import TradePriceModal from "@/components/trade/TradePriceModal";
import TradeDecisionModal from "@/components/trade/TradeDecisionModal";
import {
  fetchPostDetail,
  createFork,
  createOrder,
  type PostDetailWire,
} from "@/api/trade";

const TradeDetailPage: React.FC = () => {
  const params = useParams();
  const nav = useNavigate();

  // App.tsx 라우트 참고해서 gifticonNo 사용을 기본으로 설정
  const postId = Number(params.gifticonNo ?? params.postId ?? params.post_id);

  const [detail, setDetail] = useState<PostDetailWire | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // 모달/토스트 상태
  const [openPriceModal, setOpenPriceModal] = useState(false);
  const [openDecisionModal, setOpenDecisionModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [visible, setVisible] = useState(false);

  // 상세 로드
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const d = await fetchPostDetail(postId);
        setDetail(d);
      } catch (e: any) {
        setErr(e?.message ?? "상세 조회 실패");
      } finally {
        setLoading(false);
      }
    })();
  }, [postId]);

  // 토스트 노출
  useEffect(() => {
    if (!successMsg) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(t);
  }, [successMsg]);

  const { saveRate, expireDateStr, dday } = useMemo(() => {
    if (!detail) return { saveRate: 0, expireDateStr: "", dday: 0 };
    const rate =
      detail.menu_price > 0
        ? Math.round((1 - detail.post_price / detail.menu_price) * 100)
        : 0;
    const exp = new Date(detail.expires_at);
    const daysLeft = Math.max(0, Math.ceil((+exp - Date.now()) / 86400000));
    return {
      saveRate: rate,
      expireDateStr: exp.toISOString().slice(0, 10),
      dday: daysLeft,
    };
  }, [detail]);

  if (loading) return <div className="p-5">로딩...</div>;
  if (err || !detail) {
    return (
      <div className="p-5">
        <p className="text-red-600">{err ?? "데이터가 없습니다."}</p>
        <Button className="mt-4" onClick={() => nav(-1)}>
          뒤로가기
        </Button>
      </div>
    );
  }

  // ===== 하단 액션바 오프셋: 토스트 위치 계산에 사용 =====
  const ACTION_BAR_BOTTOM = 90; // px (하단 액션바가 붙는 bottom 값)
  const TOAST_GAP = 16;         // px (액션바 위 여유)
  const toastBottomPx = ACTION_BAR_BOTTOM + TOAST_GAP;

  return (
    <>
      <div className="px-5 pb-28">
        {/* 이미지 */}
        <div className="relative w-full aspect-[4/3] rounded-xl bg-white">
          <img
            src={detail.menu_image_url}
            alt={detail.menu_name}
            className="absolute inset-0 w-full h-full object-contain"
          />
        </div>

        {/* 판매자 배지 */}
        <div className="mt-4">
          <div className="rounded-2xl bg-emerald-50 px-4 py-3">
            <div className="text-xs text-zinc-500 mb-1">판매자</div>
            <div className="text-zinc-700 font-bold">{detail.seller_name}</div>
          </div>
        </div>

        {/* 제목/설명 */}
        <h1 className="mt-6 text-xl font-bold">{detail.menu_name}</h1>
        <p className="mt-1 text-zinc-500">{detail.menu_description}</p>

        {/* 가격 정보 */}
        <div className="mt-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">정가</span>
            <span>{detail.menu_price.toLocaleString()}원</span>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-zinc-500">총 결제금액</span>
            <div className="text-right">
              <span className="text-rose-500 font-bold mr-3">{saveRate}% SAVE</span>
              <span className="text-2xl font-extrabold">
                {detail.post_price.toLocaleString()}원
              </span>
            </div>
          </div>

          <div className="text-sm text-zinc-400 flex items-center justify-between">
            <span>* 유효기간: {expireDateStr}</span>
            <span className="text-rose-500">{dday}일 남음</span>
          </div>
        </div>

        {/* 액션 버튼 - 화면 하단 고정 */}
        <div
          className="fixed bottom-[90px] left-0 right-0 
                     px-5 pb-3 bg-white  
                     max-w-[390px] mx-auto z-40"
        >
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="tertiary"
              onClick={() => setOpenPriceModal(true)}
            >
              가격 찔러보기
            </Button>
            <Button onClick={() => setOpenDecisionModal(true)}>
              즉시구매
            </Button>
          </div>
        </div>
      </div>

      {/* 가격 찔러보기 모달 */}
      <TradePriceModal
        open={openPriceModal}
        title={detail.menu_name}
        listPrice={detail.menu_price}
        onClose={() => setOpenPriceModal(false)}
        onSubmit={async ({ offeredPrice }) => { 
          if (offeredPrice == null) return;
          try {
            await createFork(detail.post_id, offeredPrice);  
            setOpenPriceModal(false);
            setSuccessMsg("가격 찔러보기가 완료되었습니다.");
          } catch (e: any) {
            if (e.response?.status === 400) {
              setOpenPriceModal(false);
              setSuccessMsg("이미 찔러보기한 기프티콘입니다.");
            } else {
              setOpenPriceModal(false);
              setSuccessMsg("가격 찔러보기에 실패했습니다.");
            }
          }
        }}
      />

      {/* 구매 확정 모달 */}
      <TradeDecisionModal
        open={openDecisionModal}
        title={detail.menu_name}
        message="구매하시겠습니까?"
        onClose={() => setOpenDecisionModal(false)}
        onConfirm={async () => {
          await createOrder(detail.post_id); // body: { paymentMethod: "BALANCE" } 내부 처리
          setSuccessMsg("구매가 완료되었습니다.");
        }}
      />

      {/* 토스트 */}
      {successMsg && (
        <div
          className={`
            fixed left-1/2 -translate-x-1/2
            px-4 py-2 rounded-full bg-emerald-50 text-emerald-700
            font-medium shadow-md
            transition-opacity duration-700
            ${visible ? "opacity-100" : "opacity-0"}
            z-[1200] pointer-events-none
            whitespace-nowrap overflow-hidden text-ellipsis
            max-w-[calc(100vw-32px)]
          `}
          style={{
            bottom: `calc(env(safe-area-inset-bottom, 0px) + 106px)` // 액션바 위 간격
          }}
        >
          {successMsg}
        </div>
      )}

    </>
  );
};

export default TradeDetailPage;
