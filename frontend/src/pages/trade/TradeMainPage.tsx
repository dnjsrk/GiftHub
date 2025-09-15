import React, { useState, useEffect } from "react";
import Button from "@/components/common/Button";
import TradePriceModal from "@/components/trade/TradePriceModal";
import TradeDecisionModal from "@/components/trade/TradeDecisionModal";

// axios API 래퍼
import {
  fetchPosts,
  fetchPostDetail,
  createFork,
  createOrder,              
  type PostSummaryWire,
  type PostDetailWire,
} from "@/api/trade";

const TradeMainPage = () => {
  const [posts, setPosts] = useState<PostSummaryWire[]>([]);
  const [selected, setSelected] = useState<PostDetailWire | null>(null);

  const [openPriceModal, setOpenPriceModal] = useState(false);
  const [openDecisionModal, setOpenDecisionModal] = useState(false);

  const [successMsg, setSuccessMsg] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    (async () => {
      const items = await fetchPosts();
      setPosts(items);
      const detail = await fetchPostDetail(101);
      setSelected(detail);
    })();
  }, []);

  useEffect(() => {
    if (!successMsg) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(t);
  }, [successMsg]);

  if (!selected) return <div>로딩...</div>;

  return (
    <>
      <div>TradeMainPage</div>

      <div className="mt-2 text-sm text-zinc-600">
        선택된 메뉴: <b>{selected.menu_name}</b> / 브랜드명: {posts[0]?.brand_name ?? "-"}
        <br />
        정가: ₩{selected.menu_price.toLocaleString()} / 판매가: ₩{selected.post_price.toLocaleString()}
      </div>

      {/* 가격 찔러보기 버튼 */}
      <Button
        variant="primary"
        size="m"
        className="w-[200px] mt-4"
        onClick={() => setOpenPriceModal(true)}
      >
        찔러보기
      </Button>

      {/* 구매하기 버튼 */}
      <Button
        variant="primary"
        size="m"
        className="w-[200px] mt-4 ml-3"
        onClick={() => setOpenDecisionModal(true)}
      >
        구매하기
      </Button>

      {/* 가격 찔러보기 모달 → /api/forks */}
      <TradePriceModal
        open={openPriceModal}
        title={selected.menu_name}
        listPrice={selected.menu_price}
        onClose={() => setOpenPriceModal(false)}
        onSubmit={async ({ proposed }) => {
          await createFork(selected.post_id, proposed);
          setOpenPriceModal(false);
          setSuccessMsg("가격 찔러보기가 완료되었습니다.");
        }}
      />

      {/* 구매 확정 모달 → /api/orders */}
      <TradeDecisionModal
        open={openDecisionModal}
        title={selected.menu_name}
        message="구매하시겠습니까?"
        onClose={() => setOpenDecisionModal(false)}
        onConfirm={async () => {
          await createOrder(selected.post_id, selected.post_price); // ← 주문 생성
          setOpenDecisionModal(false);
          setSuccessMsg("구매가 완료되었습니다.");
        }}
      />

      {successMsg && (
        <div
          className={`fixed bottom-24 left-1/2 -translate-x-1/2
                      text-emerald-600 font-medium
                      transition-opacity duration-1000
                      ${visible ? "opacity-100" : "opacity-0"}`}
        >
          {successMsg}
        </div>
      )}
    </>
  );
};

export default TradeMainPage;
