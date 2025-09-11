import React from 'react';

const DropdownFilter = () => {
  const list: string[] = ['최신순', '추천순', '가격순', '임박순'];

  return (
    <>
      <div className="">DropdownFilter</div>

      {list.map((item) => (
        <div>{item}</div>
      ))}
    </>
  );
};

export default DropdownFilter;
