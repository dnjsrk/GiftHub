import { http, HttpResponse } from 'msw';
import {
  testMock,
  paramTestMock,
  notificationsMock,
  userProfileMock,
  forkMock,
  userBalanceMock,
} from './data';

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

  // --------------------------------------------------------

  // 아직 api 없음

  // 마이페이지/사용자 정보 조회 / GET요청
  // /api/user/profile
  http.get('/api/user/profile', () => {
    return HttpResponse.json({
      success: true,
      message: '사용자 정보 조회 성공',
      data: userProfileMock,
    });
  }),

  // 마이페이지/찔러보기한 기프티콘 조회 / GET요청
  // /api/user/fork
  http.get('/api/user/fork', () => {
    return HttpResponse.json({
      success: true,
      message: '찔러보기한 기프티콘 조회 성공',
      data: forkMock,
    });
  }),

  // 마이페이지/잔여금액 조회 / GET요청
  // /api/user/balance
  http.get('/api/user/balance', () => {
    return HttpResponse.json({
      success: true,
      message: '잔여금액 조회 성공',
      data: userBalanceMock,
    });
  }),

  // 마이페이지/사용자 로그아웃 / POST요청
  // /api/user/logout
  http.post('/api/user/logout', () => {
    return HttpResponse.json({
      success: true,
      message: '사용자 로그아웃 성공',
      data: null,
    });
  }),

  // 마이페이지/사용자 탈퇴 / DELETE요청
  // /api/user/delete
  http.delete('/api/user/delete', () => {
    return HttpResponse.json({
      success: true,
      message: '사용자 탈퇴 성공',
      data: null,
    });
  }),
];
