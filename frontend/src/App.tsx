import { Routes, Route, Navigate } from 'react-router-dom';

// layouts
import AppLayout from '@/layouts/AppLayout';
import OnboardingLayout from '@/layouts/OnboardingLayout';

// page imports
import TradeBrandPage from './pages/trade/TradeBrandPage';
import TradeDetailPage from './pages/trade/TradeDetailPage';
import TradeMainPage from './pages/trade/TradeMainPage';
import TradeRegistPage from './pages/trade/TradeRegistPage';
import AlertPage from './pages/AlertPage';
import MainPage from './pages/MainPage';
import MapDetailPage from './pages/MapDetailPage';
import MapMainPage from './pages/MapMainPage';
import MyPage from './pages/MyPage';
import WalletMainPage from './pages/WalletMainPage';
import OnBoarding from './pages/onboarding/OnBoarding';
import SearchPage from './pages/trade/SearchPage';
import SearchResultPage from './pages/trade/SearchResultPage';

function App() {
  return (
    <Routes>
      {/* ===== 온보딩 Header/Footer X ===== */}
      <Route element={<OnboardingLayout />}>
        <Route path="/onboarding" element={<OnBoarding />} />
      </Route>

      {/* ===== 일반 Header/Footer O ===== */}
      <Route element={<AppLayout />}>
      
        {/* <Route path="/" element={<MainPage />} /> */}

        {/* 최초 진입 온보딩으로 */}
        <Route path="/" element={<Navigate to="/onboarding" replace />} />
        <Route path="/wallet" element={<WalletMainPage />} />

        <Route path="/map">
          <Route index element={<MapMainPage />} />
          <Route path=":shopNo" element={<MapDetailPage />} />
        </Route>

        <Route path="/alert" element={<AlertPage />} />
        <Route path="/mypage" element={<MyPage />} />

        <Route path="/trade">
          <Route index element={<TradeMainPage />} />
          <Route path="search" element={<SearchPage />} />      
          <Route path="search/results" element={<SearchResultPage />} />             
          <Route path="brand/:brandNo" element={<TradeBrandPage />} />
          <Route path="post/:gifticonNo" element={<TradeDetailPage />} /> 
          <Route path="regist" element={<TradeRegistPage />} />
          {/* 수정하기로 이동할 시 기존 post를 불러오기 위한 페이지 */}
          <Route path="regist/:postId" element={<TradeRegistPage />} />
        </Route>

      </Route>

      {/* 나머지 경로 → 메인으로 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
