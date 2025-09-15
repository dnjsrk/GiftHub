// 공통 타입/유틸
export type ApiRes<T> = { success: boolean; message: string; data: T };

import type {
  BrandWire,
  PostSummaryWire,
  PostDetailWire,
  ForkWire,
  OrderWire,
} from "@/api/trade";

export const ok = <T,>(data: T, message = "OK"): ApiRes<T> => ({
  success: true,
  message,
  data,
});
export const err = (message: string) => ({
  success: false,
  message,
  data: null as unknown as never,
});

// 시간 유틸
const nowIso = () => new Date().toISOString();

// Trade/오승언/브랜드 조회 / GET요청
// /api/brands
export const brandsMock: BrandWire[] = [
  { id: 1, name: "스타벅스",     logo_url: "https://s3.mock/brands/starbucks.png" },
  { id: 2, name: "투썸플레이스", logo_url: "https://s3.mock/brands/twosome.png" },
  { id: 3, name: "이디야",       logo_url: "https://s3.mock/brands/ediya.png" },
];


// Trade/조수인/거래글 목록 조회 / GET요청
// /api/posts
type PostRecord = {
  post_id: number;
  brand_id: number;
  brand_name: string;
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

export const postRecordsMock: PostRecord[] = [
  {
    post_id: 101,
    brand_id: 1,
    brand_name: "스타벅스",
    menu_image_url: "https://s3.mock/menus/americano.jpg",
    menu_name: "아이스 아메리카노",
    menu_description: "시원한 에스프레소의 기본.",
    menu_price: 4500,
    post_price: 4000,
    people_count: 1,
    is_active: true,
    created_at: nowIso(),
    modified_at: nowIso(),
    total_offered_price: 0,
  },
  {
    post_id: 102,
    brand_id: 2,
    brand_name: "투썸플레이스",
    menu_image_url: "https://s3.mock/menus/latte.jpg",
    menu_name: "카페 라떼",
    menu_description: "부드러운 우유 거품과 에스프레소.",
    menu_price: 4900,
    post_price: 4200,
    people_count: 2,
    is_active: true,
    created_at: nowIso(),
    modified_at: nowIso(),
    total_offered_price: 0,
  },
  {
    post_id: 103,
    brand_id: 1,
    brand_name: "스타벅스",
    menu_image_url: "https://s3.mock/menus/coldbrew.jpg",
    menu_name: "콜드브루",
    menu_description: "진한 콜드브루의 풍미.",
    menu_price: 5500,
    post_price: 4800,
    people_count: 3,
    is_active: false,
    created_at: nowIso(),
    modified_at: nowIso(),
    total_offered_price: 0,
  },
];

export const toSummary = (r: PostRecord): PostSummaryWire => ({
  menu_image_url: r.menu_image_url,
  menu_name: r.menu_name,
  brand_name: r.brand_name,
  menu_price: r.menu_price,
  post_price: r.post_price,
});

export const toDetail = (r: PostRecord): PostDetailWire => ({
  post_id: r.post_id,
  menu_image_url: r.menu_image_url,
  menu_name: r.menu_name,
  menu_description: r.menu_description,
  menu_price: r.menu_price,
  post_price: r.post_price,
  people_count: r.people_count,
  is_active: r.is_active,
  created_at: r.created_at,
  modified_at: r.modified_at,
  total_offered_price: r.total_offered_price,
});

export const getPostRecord = (postId: number) =>
  postRecordsMock.find((p) => p.post_id === postId);


// Trade/장준우/가격 찔러보기 생성 / POST요청
// /api/forks
let forkPk = 1;
export const forksStore: ForkWire[] = [];

export const makeFork = (postId: number, offeredPrice: number): ForkWire => {
  const created = new Date();
  const fork: ForkWire = {
    id: forkPk++,
    post_id: postId,
    buyer_user_id: 1, // 데모 사용자
    offered_price: offeredPrice,
    status: "PENDING",
    created_at: created.toISOString(),
    expired_at: new Date(created.getTime() + 24 * 60 * 60 * 1000).toISOString(),
  };
  forksStore.push(fork);

  const rec = getPostRecord(postId);
  if (rec) rec.total_offered_price += offeredPrice;

  return fork;
};


// Trade/조수인/주문 생성 / POST요청 
// /api/orders
let orderPk = 1;
export const ordersStore: OrderWire[] = [];

export const makeOrder = (postId: number, finalPrice: number): OrderWire => {
  const rec = getPostRecord(postId);
  if (!rec) {
    throw new Error(`post_id=${postId} not found`);
  }

  const order: OrderWire = {
    order_id: orderPk++,
    seller_user_id: 1,
    buyer_user_id: 2,
    final_price: finalPrice,
    status: "PENDING", // 필요시 "CANCELED"/"COMPLETED"로 시나리오별 생성
    type: "INSTANT",
    created_at: nowIso(),
    post_id: postId,
    menu_id: postId,      // 데모 매핑
    fork_id: null,        // 선택 필드: 필요 시 실제 fork_id 채워 넣기
  };
  ordersStore.push(order);
  return order;
};


// 메모리 초기화
export const resetMocks = () => {
  forksStore.length = 0;
  ordersStore.length = 0;
  forkPk = 1;
  orderPk = 1;
};
