import React from 'react';

type Props = { onClick?: () => void; className?: string };

const UseCheckBtn: React.FC<Props> = ({ onClick, className = '' }) => {
  return (
    <button
      onClick={onClick}
      className={`absolute right-3 top-3 z-20 rounded-full bg-emerald-600 px-3 py-1 text-[12px] font-semibold text-white shadow ${className}`}
      aria-label="사용완료 처리"
    >
      사용완료
    </button>
  );
};

export default UseCheckBtn;
