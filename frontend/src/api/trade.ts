// import { spring } from './client';

type ApiRes<T> = { success: boolean; message: string; data: T }; // 테스트용
// type BackendRes<T> = { status: 'OK' | 'ERROR' | 'CREATED' | string; message: string; data: T }; // 서버 스펙용

// // Trade/조수인/가격 찔러보기 생성 / POST요청
// // /api/forks
export type ForkWire = {
  id: number;
  post_id: number;
  buyer_user_id: number;
  offered_price: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  created_at: string;
  expired_at: string;
};

// // Trade/조수인/거래글 등록 / POST요청 Body
// // /api/posts
export type CreatePostBody = {
  gifticon_id: number; // 개인 보관함 기프티콘 ID
  price: number; // 소수점 없는 판매가
};

// // Trade/조수인/거래글 등록 / POST요청
// // /api/posts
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

// // Trade/장준우/가격 찔러보기 생성 / POST요청
// // /api/forks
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

// // Trade/조수인/거래글 등록 / POST요청
// // /api/posts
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

// src/api/trade.ts
import { spring } from './client';

/* =========================================================
 * 공통 응답 래퍼 (서버 스펙)
 * ========================================================= */
type BackendRes<T> = {
  status: 'OK' | 'CREATED' | 'ERROR' | string;
  message: string;
  data: T;
};

/* =========================================================
 * 공통: 정렬 모드
 * ========================================================= */
export type SortMode = 'LATEST' | 'PRICE_ASC' | 'EXPIRY_ASC';

/* =========================================================
 * Trade/오승언/브랜드 조회  — GET /api/brands
 * ========================================================= */
// 서버 원형 (snake_case)
type BrandResWire = {
  id: number | string;
  name: string;
  image_url: string;
};

export type BrandWire = {
  id: number;     
  name: string;
  logo_url: string; 
};

export async function fetchBrands(): Promise<BrandWire[]> {
  const res = await spring.get<BackendRes<BrandResWire[]>>("/api/brands");
  if (String(res.data.status).toUpperCase() === "ERROR") {
    throw new Error(res.data.message || "브랜드 목록 조회 실패");
  }

  const rows = Array.isArray(res.data.data) ? res.data.data : [];
  return rows.map((b): BrandWire => ({
    id: Number.parseInt(String(b.id), 10),    // 숫자화(문자여도 OK)
    name: (b.name ?? "").trim(),
    logo_url: (b.image_url ?? "").trim(),
  }));
}


 // Trade/조수인/거래글 목록 (메인) — GET /api/posts
 // Trade/조수인/브랜드별 목록 — GET /api/posts/brand/{brandId}
type PostListItemRes = {
  menu_image_url: string;
  menu_name: string;
  brand_name: string;
  menu_price: number;
  post_price: number;
  seller_user_id: number;
};
type PostBrandListItemRes = PostListItemRes & {
  // 브랜드별 목록에서만 제공 가능
  expires_at?: string;
};
type PostListRes<TItem> = {
  cursor?: string | null;
  items?: TItem[];
  item?: TItem[]; // 문서 오타(item) 대비
};

// 프론트 뷰모델 (통일)
export type PostListItem = {
  menuImageUrl: string;
  menuName: string;
  brandName: string;
  menuPrice: number;
  postPrice: number;
  sellerUserId: number;

  /** 브랜드별 목록에서만 제공될 수 있음 */
  expiresAt?: string;

  /** 리스트에는 없음(백엔드가 넣어주면 채움) */
  postId?: number;
};

// Trade/조수인 — 메인 페이지 GET /api/posts
export async function fetchPosts(params?: {
  sortMode?: SortMode;
  cursor?: string | null;
  limit?: number;
}): Promise<{ cursor: string | null; items: PostListItem[] }> {
  const res = await spring.get<BackendRes<PostListRes<PostListItemRes>>>('/api/posts', {
    params: {
      sortMode: params?.sortMode ?? 'LATEST',
      cursor: params?.cursor ?? undefined,
      limit: params?.limit ?? 10,
    },
  });
  if (res.data.status === 'ERROR') throw new Error(res.data.message || '목록 조회 실패');

  const { cursor = null, items: _items, item: _item } = res.data.data ?? {};
  const items = (_items ?? _item ?? []) as PostListItemRes[];

  return {
    cursor,
    items: items.map((it): PostListItem => ({
      menuImageUrl: it.menu_image_url,
      menuName: it.menu_name,
      brandName: it.brand_name,
      menuPrice: it.menu_price,
      postPrice: it.post_price,
      sellerUserId: it.seller_user_id,
    })),
  };
}

// Trade/조수인 — 브랜드별 페이지 GET /api/posts/brand/{brandId}
export async function fetchPostsByBrand(
  brandId: number,
  params?: { sortMode?: SortMode; cursor?: string | null; limit?: number },
): Promise<{ cursor: string | null; items: PostListItem[] }> {
  const res = await spring.get<BackendRes<PostListRes<PostBrandListItemRes>>>(
    `/api/posts/brand/${brandId}`,
    {
      params: {
        sortMode: params?.sortMode ?? 'LATEST',
        cursor: params?.cursor ?? undefined,
        limit: params?.limit ?? 10,
      },
    },
  );
  if (res.data.status === 'ERROR') throw new Error(res.data.message || '브랜드별 목록 조회 실패');

  const { cursor = null, items: _items, item: _item } = res.data.data ?? {};
  const items = (_items ?? _item ?? []) as PostBrandListItemRes[];

  return {
    cursor,
    items: items.map((it): PostListItem => ({
      menuImageUrl: it.menu_image_url,
      menuName: it.menu_name,
      brandName: it.brand_name,
      menuPrice: it.menu_price,
      postPrice: it.post_price,
      sellerUserId: it.seller_user_id,
      expiresAt: it.expires_at,
    })),
  };
}

// Trade/조수인/거래글 상세 — GET /api/posts/{postId}
type OfferRes = { user_id: number; user_name: string; offered_price: number };
type PostDetailRes = {
  offer: OfferRes[] | null;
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
  expires_at: string;
  total_offered_price: number;
};
export type PostDetailWire = {
  offer: OfferRes[];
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
  expires_at: string;
  total_offered_price: number;
};

export async function fetchPostDetail(postId: number): Promise<PostDetailWire> {
  const res = await spring.get<BackendRes<PostDetailRes>>(`/api/posts/${postId}`);
  if (res.data.status === 'ERROR') throw new Error(res.data.message || '상세 조회 실패');
  const d = res.data.data;
  return { ...d, offer: Array.isArray(d.offer) ? d.offer : [] };
}

// Trade/조수인/거래글 수정 — PUT /api/posts/{postId}
// Trade/조수인/거래글 삭제 — DELETE /api/post/{postId}  
export async function updatePostPrice(postId: number, price: number, jwt: string): Promise<void> {
  const res = await spring.patch<BackendRes<null>>(
    `/api/posts/${postId}`,
    { price },
    { headers: { Authorization: `Bearer ${jwt}` } },
  );
  if (res.data.status === 'ERROR') throw new Error(res.data.message || '거래글 수정 실패');
}

export async function deletePost(postId: number, jwt: string): Promise<void> {
  // 문서 상 DELETE /api/post/{postId} (단수)
  const res = await spring.delete<BackendRes<null>>(`/api/post/${postId}`, {
    headers: { Authorization: `Bearer ${jwt}` },
  });
  if (res.data.status === 'ERROR') throw new Error(res.data.message || '거래글 삭제 실패');
}


/* =========================================================
 * Trade/조수인/즉시구매 — POST /api/posts/{postId}/purchase/instance
 *  - Authorization: Bearer {jwt} (필수)
 *  - Body: { paymentMethod: 'BALANCE' }
 *  - 반환: 주문 + 결제 식별자 포함
 * ========================================================= */

export type PaymentMethod = 'BALANCE';

/** 즉시구매 응답 모델 */
export type OrderWire = {
  payment_id: number;
  order_id: number;
  seller_user_id: number;
  buyer_user_id: number;
  final_price: number;
  status: 'APPROVED' | 'PENDING' | 'CANCELED' | string; // 스펙 확장 대비
  type: 'INSTANT';
  created_at: string;
  post_id: number;
  menu_id: number;
};

/** 즉시구매 생성 (다른 페이지에서 `createOrder`로 사용) */
export async function createOrder(
  postId: number,
  jwt: string,
  paymentMethod: PaymentMethod = 'BALANCE',
): Promise<OrderWire> {
  const res = await spring.post<BackendRes<OrderWire>>(
    `/api/posts/${postId}/purchase/instance`,
    { paymentMethod },
    { headers: { Authorization: `Bearer ${jwt}` } },
  );
  if (res.data.status === 'ERROR') {
    throw new Error(res.data.message || '즉시구매 실패');
  }
  return res.data.data;
}
