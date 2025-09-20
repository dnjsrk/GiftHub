import axios from "axios";

type SearchApiRes<T> = { status: "OK" | "ERROR"; message: string; data: T };

/** 혹시 공통 게이트웨이가 success 포맷으로 감쌀 경우 대비 */
type GatewayApiRes<T> = { success: boolean; message: string; data: T };

/** 서버 스펙 그대로 매핑 */
export type SearchPostWire = {
  id: number;
  menu: string;
  brand: string;
  image_url: string;
  regular_price: number;
  discount_price: number;
  discount_rate: number;
};

export type SearchPagingWire = {
  nextCursor?: string | null; // 없을 수도 있으니 optional + null 허용
  hasNext: boolean;
};

export type SearchDataWire = {
  posts: SearchPostWire[];
  paging: SearchPagingWire;
};

export type SearchQuery = {
  keyword: string;         // required
  cursor?: string | null;  // optional
  signal?: AbortSignal;    // optional(요청 취소용)
};

/** 내부 가드: status형/ success형 둘 다 안전하게 처리 */
function unwrapSearchData<T>(payload: SearchApiRes<T> | GatewayApiRes<T>): T {
  // status 포맷 우선
  if ((payload as SearchApiRes<T>).status) {
    const p = payload as SearchApiRes<T>;
    if (p.status !== "OK") throw new Error(p.message || "검색 실패");
    return p.data;
  }
  // success 포맷 대응
  const g = payload as GatewayApiRes<T>;
  if (!g.success) throw new Error(g.message || "검색 실패");
  return g.data;
}

/**
 * 검색 결과 조회 (커서 기반 페이지네이션)
 * - 첫 페이지: fetchSearchPosts({ keyword })
 * - 다음 페이지: fetchSearchPosts({ keyword, cursor: nextCursor })
 */
export async function fetchSearchPosts(params: SearchQuery): Promise<SearchDataWire> {
  const { keyword, cursor, signal } = params;

  const res = await axios.get<SearchApiRes<SearchDataWire> | GatewayApiRes<SearchDataWire>>(
    "/api/search",
    {
      params: {
        keyword,
        ...(cursor ? { cursor } : {}),
      },
      signal,
    }
  );

  return unwrapSearchData<SearchDataWire>(res.data);
}

/** 편의 함수: 다음 페이지 로더 */
export async function fetchSearchNext(keyword: string, cursor: string, signal?: AbortSignal) {
  return fetchSearchPosts({ keyword, cursor, signal });
}
