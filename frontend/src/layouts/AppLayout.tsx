import { Outlet } from 'react-router-dom';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';

const APP_MAX_W = 'max-w-[412px]'; // 프레임 폭

export default function AppLayout() {
  return (
    // 바깥 배경 (좌우 여백)
    <div className="min-h-dvh bg-[var(--bg-2)]">
      {/* 앱 프레임 (중앙정렬 + 상대좌표계) */}
      <div className={`relative mx-auto w-full ${APP_MAX_W} min-h-dvh bg-1`}>
        <Header />

        {/* 푸터 높이만큼 패딩 (겹침 방지) */}
        <main className="pb-[76px]">
          {' '}
          {/* Footer 높이(px) + safe-area 여유 */}
          <Outlet />
        </main>

        {/* 프레임 기준으로 정확히 바닥에 붙임 */}
        <Footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[412px] z-50" />
      </div>
    </div>
  );
}
