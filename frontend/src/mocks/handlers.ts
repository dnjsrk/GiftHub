import { http, HttpResponse } from 'msw';
import { testMock, paramTestMock, notificationsMock } from './data';
import {
  ok,
  err,
  brandsMock,
  postRecordsMock,
  toSummary,
  toDetail,
  makeFork,
  makeOrder,
} from "./h_data";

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

  // ──────────────────────────────────────────────
  // Trade/오승언/브랜드 조회 / GET요청
  // /api/brands
  http.get('/api/brands', async () => {
    return HttpResponse.json(ok(brandsMock, '브랜드 목록 조회 성공'));
  }),

  // Trade/조수인/거래글 목록 조회 / GET요청
  // /api/posts
  http.get('/api/posts', async () => {
    const items = postRecordsMock.map(toSummary);
    return HttpResponse.json(ok({ items }, '거래글 목록 조회 성공'));
  }),

  // Trade/조수인/브랜드별 거래글 조회 / GET요청
  // /api/posts/brand/:brandId
  http.get('/api/posts/brand/:brandId', async ({ params }) => {
    const brandId = Number(params.brandId);
    if (!Number.isFinite(brandId)) {
      return HttpResponse.json(err('잘못된 brandId'), { status: 400 });
    }
    const items = postRecordsMock
      .filter((p) => p.brand_id === brandId)
      .map(toSummary);

    return HttpResponse.json(ok({ items }, '브랜드별 거래글 조회 성공'));
  }),

  // Trade/조수인/거래글 상세 조회 / GET요청
  // /api/posts/:postId
  http.get('/api/posts/:postId', async ({ params }) => {
    const postId = Number(params.postId);
    if (!Number.isFinite(postId)) {
      return HttpResponse.json(err('잘못된 postId'), { status: 400 });
    }
    const rec = postRecordsMock.find((p) => p.post_id === postId);
    if (!rec) {
      return HttpResponse.json(err('해당 게시글이 없습니다.'), { status: 404 });
    }
    return HttpResponse.json(ok(toDetail(rec), '거래글 상세 조회 성공'));
  }),

  // Trade/장준우/가격 찔러보기 생성 / POST요청
  // /api/forks
  http.post('/api/forks', async ({ request }) => {
    const body = await request.json().catch(() => ({} as any));
    const { post_id, offered_price } = body ?? {};

    if (!Number.isFinite(post_id) || !Number.isFinite(offered_price)) {
      return HttpResponse.json(
        err('post_id, offered_price가 필요합니다.'),
        { status: 400 },
      );
    }

    const rec = postRecordsMock.find((p) => p.post_id === Number(post_id));
    if (!rec) {
      return HttpResponse.json(err('존재하지 않는 post_id 입니다.'), { status: 404 });
    }

    const fork = makeFork(Number(post_id), Number(offered_price));
    return HttpResponse.json(ok(fork, '가격 찔러보기 생성 성공'));
  }),

  // Trade/조수인/주문 생성 / POST요청
  // /api/orders
  http.post('/api/orders', async ({ request }) => {
    const body = await request.json().catch(() => ({} as any));
    const { post_id, final_price } = body ?? {};

    if (!Number.isFinite(post_id) || !Number.isFinite(final_price)) {
      return HttpResponse.json(err('post_id, final_price가 필요합니다.'), { status: 400 });
    }

    const order = makeOrder(Number(post_id), Number(final_price));
    return HttpResponse.json(ok(order, '주문 생성에 성공하였습니다.'));
  }),
];
