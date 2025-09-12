import React from 'react';
import man from '@/assets/mypage/man.png';
import coin from '@/assets/mypage/coin.png';

type Props = {};

const MyPage = (props: Props) => {
  return (
    <>
      <div className="h-full bg-[var(--primary)]">
        <div>
          <div className="w-[250px]">
            <img src={man} />
          </div>
          <div>
            <div>잔여금액</div>
            <div>
              <img src={coin} />
              <div>000원</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MyPage;
