import { spring } from './client';

type ApiRes<T> = {
  status: 'OK' | 'ERROR';
  message: string;
  data: T;
};

// Trade/조수인/거래글 등록 / POST요청
// /api/posts
export type CreatePostBody = {
  gifticon_id: number; // 개인 보관함 기프티콘 ID
  price: number; // 소수점 없는 판매가
};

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

// Trade/조수인/거래글 등록 / POST요청
// /api/posts
export async function createPost(
  body: CreatePostBody,
  jwt: string,
): Promise<PostWire> {
  const res = await spring.post<ApiRes<PostWire>>('/api/posts', body, {
    headers: { Authorization: `Bearer ${jwt}` },
  });
  if (res.data.status !== 'OK') throw new Error(res.data.message);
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
  if (res.data.status !== 'OK') throw new Error(res.data.message);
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
