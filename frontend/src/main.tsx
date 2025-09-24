import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { BrowserRouter } from 'react-router-dom';

// MSW 활성화 함수
// async function enableMocking() {
//   if (!import.meta.env.DEV) {
//     return;
//   }
//   // MSW 브라우저 워커를 가져온다.
//   const { worker } = await import('./mocks/browser.ts');

//   return worker.start({
//     // 처리되지 않은 요청은 실제 네트워크로 보내도록 허용
//     onUnhandledRequest: 'bypass',
//   });
// }

const root = createRoot(document.getElementById('root')!);

if ('serviceWorker' in navigator) {
  // FCM 푸시용
  navigator.serviceWorker
    .register('/firebase-messaging-sw.js')
    .then(() => console.log('FCM Service Worker registered'))
    .catch(console.error);

  // PWA 기능용
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then(() => console.log('PWA Service Worker registered'))
      .catch(console.error);
  });
}

// npm run dev 환경에서 msw 적용 / 실제 빌드시에는 자동으로 적용되지 않음.
// enableMocking().then(() => {
//   root.render(
//     <StrictMode>
//       <BrowserRouter>
//         <App />
//       </BrowserRouter>
//     </StrictMode>,
//   );
// });

// 만약 npm rin dev 환경에서 실제 서버데이터 호출이 필요할 경우 아래의 코드 주석해제 및 윗부분 코드 주석
root.render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
