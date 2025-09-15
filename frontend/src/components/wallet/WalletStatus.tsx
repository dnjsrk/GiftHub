import React from 'react';

type Props = { children: string; selected?: boolean; onClick?: () => void };

const WalletStatus: React.FC<Props> = ({ children, selected, onClick }) => {
  return (
    <>
      <button
        className="cursor-pointer"
        type="button"
        onClick={onClick}
        aria-pressed={!!selected}
      >
        <div
          className={[
            'w-[120px] border-b-2 text-center pb-1',
            selected
              ? 'border-[var(--primary)] text-[var(--primary)] fw-700'
              : 'border-[#A4ADB2] text-[#A4ADB2]',
          ].join(' ')}
        >
          {children}
        </div>
      </button>
    </>
  );
};

export default WalletStatus;
