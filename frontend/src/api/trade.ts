import { spring } from './client';

type ApiRes<T> = { success: boolean; message: string; data: T };

// Trade/오승언/브랜드 조회 / GET요청
// /api/brands
export type BrandWire = {
  id: number;
  name: string;
  logo_url: string;
};

// Trade/조수인/거래글 요약 정보 / GET요청
// /api/posts
// @/api/trade.ts (또는 공통 타입 선언부)
export type PostSummaryWire = {
  post_id: number;
  brand_id: number;
  brand_name: string;
  menu_image_url: string;
  menu_name: string;
  menu_price: number; // 원가
  post_price: number; // 판매가 (가격순 기준)
  created_at: string; // 최신순 기준
  expire_at: string; // 임박순 쓰려면 나중에 추가
  discount_rate?: number; // 추천순 가중치(없으면 내부에서 계산)
};

// Trade/조수인/거래글 상세 조회 / GET요청
// /api/posts/{post_id}
export type PostDetailWire = {
  post_id: number;
  menu_image_url: string;
  menu_name: string;
  menu_description: string;
  menu_price: number;
  post_price: number;
  people_count: number;
  is_active: boolean;
  created_at: string;
  modified_at: string;
  expire_at: string;
  total_offered_price: number;

  discount_rate?: number; // 추천순 가중치(없으면 내부에서 계산)
};

// Trade/장준우/가격 찔러보기 생성 / POST요청
// /api/forks
export type ForkWire = {
  id: number;
  post_id: number;
  buyer_user_id: number;
  offered_price: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  created_at: string;
  expired_at: string;
};

// Trade/조수인/주문 생성 / POST요청
// /api/orders
export type OrderWire = {
  order_id: number;
  seller_user_id: number;
  buyer_user_id: number;
  final_price: number;
  status: 'PENDING' | 'COMPLETED' | 'CANCELED';
  type: 'INSTANT' | 'OFFER';
  created_at: string;
  post_id: number;
  menu_id: number;
  fork_id?: number | null; // ← Nullable 컬럼이므로 선택 필드
};

// Trade/조수인/거래글 등록 / POST요청 Body
// /api/posts
export type CreatePostBody = {
  gifticon_id: number; // 개인 보관함 기프티콘 ID
  price: number; // 소수점 없는 판매가
};

// Trade/조수인/거래글 등록 / POST요청
// /api/posts
export type PostWire = {
  post_id: number;
  menu_image_url: string;
  menu_name: string;
  menu_description: string;
  menu_price: number;
  post_price: number;
  people_count: number;
  is_active: boolean;
  created_at: string;
  modified_at: string;
  total_offered_price: number;
};

// Chart/오승언/메뉴별 평균 판매가 조회 / GET 요청
// /api/menu/price_history
export type PriceHistoryItemWire = {
  date: string;
  average_price: number;
};

export type MenuPriceHistoryWire = {
  today_average_price: number;
  ai_recommend_price: number;
  history: PriceHistoryItemWire[];
};

// Trade/오승언/브랜드 조회 / GET요청
// /api/brands
export async function fetchBrands(): Promise<BrandWire[]> {
  const res = await spring.get<ApiRes<BrandWire[]>>('/api/brands');
  console.log(res);
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
}

// Trade/조수인/거래글 목록 조회 / GET요청
// /api/posts
export async function fetchPosts(): Promise<PostSummaryWire[]> {
  const res =
    await spring.get<ApiRes<{ items: PostSummaryWire[] }>>('/api/posts');
  console.log(res.data.data.items);
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data.items;
}

// Trade/조수인/브랜드별 거래글 조회 / GET요청
// /api/posts/brand/{brandId}?sort=latest|recommended|price|expireSoon
export type SortKey = 'latest' | 'recommended' | 'price' | 'expireSoon';

export async function fetchPostsByBrand(
  brandId: number,
  sort: SortKey = 'latest',
): Promise<PostSummaryWire[]> {
  const res = await spring.get<ApiRes<{ items: PostSummaryWire[] }>>(
    `/api/posts/brand/${brandId}`,
    { params: { sort } },
  );
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data.items;
}

// Trade/조수인/거래글 상세 조회 / GET요청
// /api/posts/{post_id}
export async function fetchPostDetail(postId: number): Promise<PostDetailWire> {
  const res = await spring.get<ApiRes<PostDetailWire>>(`/api/posts/${postId}`);
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
}

// Trade/장준우/가격 찔러보기 생성 / POST요청
// /api/forks
export async function createFork(
  postId: number,
  offeredPrice: number,
): Promise<ForkWire> {
  const res = await spring.post<ApiRes<ForkWire>>('/api/forks', {
    post_id: postId,
    offered_price: offeredPrice,
  });
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
}

// Trade/조수인/주문 생성 / POST요청
// /api/orders
export async function createOrder(
  postId: number,
  finalPrice: number,
): Promise<OrderWire> {
  const res = await spring.post<ApiRes<OrderWire>>('/api/orders', {
    post_id: postId,
    final_price: finalPrice,
  });
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
}

// Trade/조수인/거래글 등록 / POST요청
// /api/posts
export async function createPost(
  body: CreatePostBody,
  jwt: string,
): Promise<PostWire> {
  const res = await spring.post<ApiRes<PostWire>>('/api/posts', body, {
    headers: { Authorization: `Bearer ${jwt}` },
  });
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
}

// Chart/오승언/메뉴별 평균 판매가 조회 / GET 요청
// /api/menu/price_history
export async function fetchMenuPriceHistory(
  gifticonId: number,
  jwt: string,
): Promise<MenuPriceHistoryWire> {
  const res = await spring.get<ApiRes<MenuPriceHistoryWire>>(
    '/api/menu/price_history',
    {
      params: { gifticonId },
      headers: { Authorization: `Bearer ${jwt}` },
    },
  );
  if (!res.data.success) throw new Error(res.data.message);
  return res.data.data;
}

export function toChartSeries(
  history: { date: string; average_price: number }[],
) {
  return history
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()) // 오래된 순 정렬
    .map((h) => {
      const day = new Date(h.date).getDate(); // 날짜에서 일(day)만 추출
      return {
        date: `${day}일`,
        value: h.average_price,
      };
    });
}
