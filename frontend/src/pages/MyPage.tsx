import React from 'react';
import MyGifticonItem from '../components/common/MyGifticonItem';
import americano from '../assets/item/americano.png';

type Props = {};

const MyPage = (props: Props) => {
  return (
    <>
      <MyGifticonItem
        brand="스타벅스"
        product="아이스 아메리카노"
        expireDate="2025.09.27"
        imageUrl={americano}
        onClick={() => alert('쿠폰으로 이동')}
      />
    </>
  );
};

export default MyPage;
