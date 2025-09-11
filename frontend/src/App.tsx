import { Route, Routes, useLocation } from 'react-router-dom';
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
import Footer from './components/common/Footer';
import OnBoardingOne from './pages/onboarding/OnBoardingOne';

function App() {
  const { pathname } = useLocation();

  // 특정 페이지(거래 등록)에서는 푸터 숨기고 싶다면 조건 추가
  // const hideFooter = pathname.startsWith("/trade/regist");

  return (
    <div className="relative h-full bg-1 text-1">
      <main className="pb-24">
        <Routes>
          <Route path="/" element={<MainPage />} />

          <Route path="onboarding">
            <Route index element={<OnBoardingOne />} />
          </Route>

          <Route path="trade">
            <Route index element={<TradeMainPage />} />
            <Route path="brand/:brandNo" element={<TradeBrandPage />} />
            <Route path=":gifticonNo" element={<TradeDetailPage />} />
            <Route path="regist" element={<TradeRegistPage />} />
          </Route>

          <Route path="map">
            <Route index element={<MapMainPage />} />
            <Route path=":shopNo" element={<MapDetailPage />} />
          </Route>

          <Route path="alert" element={<AlertPage />} />
          <Route path="mypage" element={<MyPage />} />
          <Route path="wallet" element={<WalletMainPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
