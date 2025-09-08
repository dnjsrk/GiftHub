import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { BrowserRouter } from 'react-router-dom';

// MSW 활성화 함수
async function enableMocking() {
  if (!import.meta.env.DEV) {
    return;
  }
  // MSW 브라우저 워커를 가져온다.
  const { worker } = await import('./mocks/browser.ts');

  return worker.start({
    // 처리되지 않은 요청은 실제 네트워크로 보내도록 허용
    onUnhandledRequest: 'bypass',
  });
}

const root = createRoot(document.getElementById('root')!);

enableMocking().then(() => {
  root.render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  );
});
