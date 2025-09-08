import React, { useState } from 'react';
import * as api from '../api/index';

const MainPage = () => {
  const [text, setText] = useState('초기상태');

  const onClick = async () => {
    const msg = await api.testCall();
    setText(msg);
  };

  const onClickParam = async (id: number) => {
    const msg = await api.paramTestCall(id);
    setText(msg);
  };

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
    </div>
  );
};

export default MainPage;
