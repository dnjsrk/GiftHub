import { http, HttpResponse } from 'msw';
import { testMock, paramTestMock, notificationsMock } from './data';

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

  // 알림/장준우/알림 목록 조회 / GET요청
  // /api/notifications
  http.get('/api/notifications', () => {
    return HttpResponse.json({
      success: true,
      message: 'ok',
      data: notificationsMock,
    });
  }),

  // 가격 찔러보기/장준우/가격 찔러보기 수락, 거절 개발 예정 (스켈레톤임)
  http.post('/api/notifications/:id/:action', ({ params }) => {
    // action: 'accept' | 'reject' 등
    return HttpResponse.json({
      success: true,
      message: String(params.action),
      data: null,
    });
  }),
];
