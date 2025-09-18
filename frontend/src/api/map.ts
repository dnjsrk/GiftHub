import { spring } from './client';

type ApiRes<T> = { status: 'OK' | 'ERROR'; message: string; data: T };

// Map/오승언/내가 가진 기프티콘 브랜드 목록 조회 / GET 요청
// /api/brands/me
export type BrandNameWire = {
  brand_id: number;
  brand: string;
};

export async function fetchBrandName(jwt: string): Promise<BrandNameWire[]> {
  const res = await spring.get<ApiRes<BrandNameWire[]>>('/api/brands/me', {
    headers: { Authorization: `Bearer ${jwt}` },
  });
  if (res.data.status !== 'OK') throw new Error(res.data.message);
  return res.data.data;
}
