import React, { useState } from 'react';
import Button from '@/components/common/Button';
import Accordion from '@/components/trade/Accordion';
import PriceChart from '@/components/trade/PriceChart';

const TradeRegistPage: React.FC = () => {
  const [aiHelp, setAiHelp] = useState(false);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');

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
        <section className="space-y-2">
          <label className=" text-[12px] text-black/90">판매 물건</label>
          <button className="grid h-[60px] w-[60px] place-content-center radius-s border border-[var(--divider-1)] bg-[var(--green-50)] m-3">
            <svg width="24" height="24" viewBox="0 0 24 24">
              <path
                d="M12 5v14M5 12h14"
                stroke="#464A4D"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </section>

        {/* 제목 입력 */}
        <section className="space-y-2">
          <label className="block text-[12px] text-black/90">제목</label>
          <div className="radius-l border border-[var(--divider-2)] px-3 py-2">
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
            <input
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
        <Button variant="primary" size="l" className="w-[160px]">
          즉시구매
        </Button>
      </div>
    </div>
  );
};

export default TradeRegistPage;
