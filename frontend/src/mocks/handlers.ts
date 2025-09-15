import { http, HttpResponse } from 'msw';
import {
  testMock,
  paramTestMock,
  myGifticonsMock,
  notificationsMock,
} from './data';

// MyGifticion 무한스크롤 페이지네이션 관련 코드 시작
type Status = 'available' | 'for_sale' | 'used';

// 커서 토큰이 어떤 위치를 가리키는지 저장
type TokenState = { status: Status; index: number };
const tokenStore = new Map<string, TokenState>();

const makeToken = (s: Status, index: number) => {
  const t =
    (globalThis.crypto as any)?.randomUUID?.() ??
    `t_${Math.random().toString(36).slice(2)}_${Date.now()}`;
  tokenStore.set(t, { status: s, index });
  return t;
};

// MyGifticion 무한스크롤 페이지네이션 관련 코드 끝

export const handlers = [
  //1. 테스트 핸들러
  http.get('/api/test', () => {
    return HttpResponse.json({
      success: true,
      message: '요청 성공!',
      data: testMock,
    });
  }),

  // 2) 파라미터 테스트
  http.get('/api/test/:id', ({ params }) => {
    const idStr = params.id as string | undefined;
    const idNum = idStr ? Number(idStr) : NaN;

    if (Number.isNaN(idNum)) {
      return HttpResponse.json(
        { success: false, message: '잘못된 id 파라미터', data: null },
        { status: 400 },
      );
    }

    const paramData = paramTestMock.find((item) => item.id === idNum);

    if (!paramData) {
      return HttpResponse.json(
        { success: false, message: '데이터를 찾을 수 없습니다.', data: null },
        { status: 404 },
      );
    }

    return HttpResponse.json({
      success: true,
      message: '요청 성공!',
      data: paramData,
    });
  }),

  // 개인 보관함 / 오승언 / 내 기프티콘 목록 조회 / GET요청
  // /api/gifticons
  http.get(`/api/gifticons`, ({ request }) => {
    const url = new URL(request.url);

    const status = (url.searchParams.get('status') ?? 'available') as Status;
    const limit = Number(url.searchParams.get('limit') ?? '10');
    const cursor = url.searchParams.get('cursor');

    const base = myGifticonsMock[status] ?? [];

    let startIndex = 0;

    if (cursor) {
      const st = tokenStore.get(cursor);
      if (!st || st.status !== status) {
        return HttpResponse.json(
          { status: 'ERROR', message: 'Invalid cursor', data: null },
          { status: 400 },
        );
      }
      startIndex = st.index;
    }

    const items = base.slice(startIndex, startIndex + limit);
    console.log(
      '[MSW]',
      status,
      { cursor, startIndex, limit },
      '→ ids:',
      items.map((i) => i.id),
    );
    const nextIndex = startIndex + items.length;
    const nextCursor =
      nextIndex < base.length ? makeToken(status, nextIndex) : null;

    return HttpResponse.json({
      status: 'OK',
      message: '기프티콘 목록 조회에 성공하였습니다.',
      data: { items, cursor: nextCursor }, // ← 응답 스키마: items + cursor
    });
  }),

  // 가격 찔러보기/장준우/가격 찔러보기 수락, 거절 개발 예정 (스켈레톤임)
  http.post('/api/notifications/:id/:action', ({ params }) => {
    // action: 'accept' | 'reject' 등
    return HttpResponse.json({
      status: 'OK',
      message: String(params.action),
      data: null,
    });
  }),
];
