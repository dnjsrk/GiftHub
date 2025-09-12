import { Routes, Route, Navigate } from "react-router-dom";

// layouts
import AppLayout from "@/layouts/AppLayout";
import OnboardingLayout from "@/layouts/OnboardingLayout";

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
<<<<<<< HEAD
import Footer from './components/common/Footer';
import OnBoardingOne from './pages/onboarding/OnBoarding';
=======
import OnBoardingOne from "./pages/onboarding/OnBoardingOne";
>>>>>>> 7583ab955c75aad91b774b2e516fccddba918b05

function App() {
  return (
    <Routes>
      {/* ===== 온보딩 Header/Footer X ===== */}
      <Route element={<OnboardingLayout />}>
        <Route path="/onboarding" element={<OnBoardingOne />} />
      </Route>

<<<<<<< HEAD
          <Route path="onboarding" element={<OnBoardingOne />} />

          <Route path="trade">
            <Route index element={<TradeMainPage />} />
            <Route path="brand/:brandNo" element={<TradeBrandPage />} />
            <Route path=":gifticonNo" element={<TradeDetailPage />} />
            <Route path="regist" element={<TradeRegistPage />} />
          </Route>
=======
      {/* ===== 일반 Header/Footer O ===== */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<MainPage />} />
>>>>>>> 7583ab955c75aad91b774b2e516fccddba918b05

        <Route path="/wallet" element={<WalletMainPage />} />

        <Route path="/map">
          <Route index element={<MapMainPage />} />
          <Route path=":shopNo" element={<MapDetailPage />} />
        </Route>

        <Route path="/alert" element={<AlertPage />} />
        <Route path="/mypage" element={<MyPage />} />

        <Route path="/trade">
          <Route index element={<TradeMainPage />} />
          <Route path="brand/:brandNo" element={<TradeBrandPage />} />
          <Route path=":gifticonNo" element={<TradeDetailPage />} />
          <Route path="regist" element={<TradeRegistPage />} />
        </Route>
      </Route>

      {/* 나머지 경로 → 메인으로 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;