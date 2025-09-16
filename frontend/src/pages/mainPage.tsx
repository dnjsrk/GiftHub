import React, { useState } from 'react';
import * as api from '../api/index';
import Button from '../components/common/Button';
import { useNavigate } from 'react-router-dom';
import DropdownFilter from '../components/common/DropdownFilter';

// 필터 사용장소에서 해당 props를 넘겨줍니다.
// 기본으로 컴포넌트에 동일한 배열이 들어가있습니다.
const OPTIONS = ['최신순', '추천순', '가격순', '임박순'] as const;

const MainPage = () => {
  const [text, setText] = useState('초기상태');
  // 선택된 필터 id를 설정하고 api호출 등에 활용합니다.
  const [selectedFilterId, setSelectedFilterId] = useState<number | null>(null);

  const onClick = async () => {
    const msg = await api.testCall();
    setText(msg);
  };

  const onClickParam = async (id: number) => {
    const msg = await api.paramTestCall(id);
    setText(msg);
  };

  const nav = useNavigate();

  return (
    <div>
      mainPage
      <section className="flex flex-col gap-2">
        <button className="bg-amber-100" onClick={() => onClick()}>
          api 호출 테스트
        </button>
        <button className="bg-red-100" onClick={() => onClickParam(1)}>
          1번 api 호출 테스트
        </button>
        <button className="bg-blue-100" onClick={() => onClickParam(2)}>
          2번 api 호출 테스트
        </button>
        <button className="bg-green-100" onClick={() => onClickParam(3)}>
          3번 api 호출 테스트
        </button>
      </section>
      <h1>{text}</h1>
      <div className="flex flex-col gap-3">
        <Button
          variant="primary"
          size="m"
          className="w-[200px]"
          onClick={() => {
            nav('/trade/regist');
          }}
          children="확인하기"
        />
        <Button
          variant="primary"
          size="m"
          className="w-[200px]"
          onClick={() => {
            nav('/wallet');
          }}
          children="보관소 가기"
        />
        <DropdownFilter
          placement="right" //placement를 통해 필터가 어느 사이드에 위치할지 설정합니다.
          options={OPTIONS} // 사용자가 정의한 옵션들을 넘겨줍니다.
          onChangeIndex={(i) => setSelectedFilterId(i)} // 선택된 필터의 id를 부모로 전달합니다.
        />
        {selectedFilterId}
      </div>
    </div>
  );
};

export default MainPage;
