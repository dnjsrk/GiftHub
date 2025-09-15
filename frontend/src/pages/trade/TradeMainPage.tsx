import React, { useState, useEffect } from "react";
import Button from "@/components/common/Button";
import TradePriceModal from "@/components/trade/TradePriceModal";

type Props = {};

const TradeMainPage = (props: Props) => {
  const [openPriceModal, setOpenPriceModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");     // 메시지 상태
  const [visible, setVisible] = useState(false);        // fade 상태

  // 3초 뒤 사라지는 타이머
  useEffect(() => {
    if (successMsg) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  return (
    <>
      <div>TradeMainPage</div>

      <Button
        variant="primary"
        size="m"
        className="w-[200px] mt-4"
        onClick={() => setOpenPriceModal(true)}
      >
        찔러보기
      </Button>

      <TradePriceModal
        open={openPriceModal}
        title="스타벅스 아이스 아메리카노"
        listPrice={4500}
        onClose={() => setOpenPriceModal(false)}
        onSubmit={async ({ proposed }) => {
          console.log("제안가 전송:", proposed);
          setOpenPriceModal(false); // 모달 닫기
          setSuccessMsg("가격 찔러보기가 완료되었습니다.");
        }}
      />

      {/* 완료 메시지 (텍스트만, 화면 중앙 하단/푸터 위) */}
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
