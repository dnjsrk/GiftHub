import React, { useState } from "react";
import Button from "../../components/common/Button";          // 경로 수정
import TradePriceModal from "../../components/trade/TradePriceModal"; // 경로 수정

type Props = {};

const TradeMainPage = (props: Props) => {
  const [openPriceModal, setOpenPriceModal] = useState(false);

  return (
    <>
      <div>TradeMainPage</div>

      <Button
        variant="primary"
        size="m"
        className="w-[200px] mt-4"
        onClick={() => setOpenPriceModal(true)}
      >
        가격 모달 열기
      </Button>

      <TradePriceModal
        open={openPriceModal}
        title="스타벅스 아이스 아메리카노"
        listPrice={4500}
        minPrice={1000}
        onClose={() => setOpenPriceModal(false)}
        onSubmit={async ({ proposed }) => {
          console.log("제안가 전송:", proposed);
        }}
      />
    </>
  );
};

export default TradeMainPage;
