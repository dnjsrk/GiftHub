import React, { useRef, useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

type Props = {
  defaultOpen?: boolean; // 처음 렌더링 시 열림 여부
  children: React.ReactNode; // 상세 내용
  className?: string;
};

const Accordion: React.FC<Props> = ({
  defaultOpen = false,
  children,
  className,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const panelRef = useRef<HTMLDivElement>(null);
  const [maxH, setMaxH] = useState<number | undefined>(undefined); // max-height 값

  // open 변경 시 콘텐츠 높이 측정해서 열고 닫음
  // → 닫힐 때는 0, 열릴 때는 실제 콘텐츠 높이(px)로 설정
  useEffect(() => {
    if (!panelRef.current) return;
    setMaxH(open ? panelRef.current.scrollHeight : 0);
  }, [open, children]);

  return (
    <section
      className={`radius-l border border-[var(--divider-1)] bg-[var(--bg-1)] ${className ?? ''}`}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3"
      >
        <span className="text-1 label-l">시세보기</span>
        <ChevronDown
          size={20}
          strokeWidth={2}
          className={`text-[var(--text-2)] opacity-70 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* 패널 */}
      <div
        style={{ maxHeight: maxH, transition: 'max-height 280ms ease' }}
        className="overflow-hidden"
      >
        {/* scrollHeight 측정을 위해 ref 연결 */}
        {open && (
          <div ref={panelRef} className="px-4 pb-4">
            {children}
          </div>
        )}
      </div>
    </section>
  );
};

export default Accordion;
