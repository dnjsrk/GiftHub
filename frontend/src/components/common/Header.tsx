import { ArrowLeft, UserRound, Bell, CirclePlus, Wallet } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOverlayStore } from '@/stores/useOverlayStore';

const TITLES: Record<string, string> = {
  '/': '내 지갑',
  '/main': '내 지갑',
  '/wallet': '보관함',
  '/map': '지도',
  '/trade': '거래소',
  '/alert': '알림',
  '/mypage': '마이페이지',
};

type Props = React.HTMLAttributes<HTMLElement>;

export default function Header({ className }: Props) {
  const nav = useNavigate();
  const { pathname } = useLocation();

  // 현재 경로에서 제목 찾기
  const entry = Object.entries(TITLES).find(
    ([path]) => pathname === path || pathname.startsWith(path + '/'),
  );
  const title = entry?.[1] ?? '페이지';

  const isQuick = pathname === '/' || pathname.startsWith('/main');
  const isWallet = pathname.startsWith('/wallet');

  // 보관함에서 CirclePlus 클릭 시 모달 관련 로직
  const open = useOverlayStore((s) => s.openWalletRegist);

  // 보관함에서 CirclePlus 클릭 시 모달 관련 로직 끝

  return (
    <header
      className={[
        'fixed top-0 left-1/2 -translate-x-1/2 z-50 bg-white shadow-sm h-14 flex items-center justify-between px-4 w-full max-w-[430px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* 왼쪽 */}
      {isQuick ? (
        <button
          onClick={() => nav('/wallet')}
          className="w-8 h-8 flex items-center justify-center"
        >
          <Wallet size={22} />
        </button>
      ) : (
        <button
          onClick={() => nav(-1)}
          className="w-8 h-8 flex items-center justify-center"
        >
          <ArrowLeft size={22} />
        </button>
      )}

      {/* 중앙 (동적으로 변경된 제목) */}
      <div className="text-lg font-semibold text-zinc-700">{title}</div>

      {/* 오른쪽 */}
      {isWallet ? (
        <button onClick={open}>
          <CirclePlus size={22} />
        </button>
      ) : (
        <button
          onClick={() => (isQuick ? nav('/mypage') : nav('/alert'))}
          className="w-8 h-8 flex items-center justify-center"
        >
          {isQuick ? <UserRound size={22} /> : <Bell size={22} />}
        </button>
      )}
    </header>
  );
}
