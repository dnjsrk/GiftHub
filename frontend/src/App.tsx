import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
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

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<MainPage />} />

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
    </>
  );
}

export default App;
