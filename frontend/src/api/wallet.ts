import axios from 'axios';

// 개인 보관함 / 오승언 / 내 기프티콘 목록 조회 / GET요청
// /api/gifticons
export type MyGifticonsWire = {
  id: number;
  image_url: string;
  brand: string;
  title: string;
  expires_at: string;
};

export type GifticonStatus = 'available' | 'for_sale' | 'used';

type GifticonsResponse = {
  status: 'OK' | 'ERROR';
  message: string;
  data: { items: MyGifticonsWire[]; cursor: string | null }; // 권장 스키마
};

export async function fetchMyGifticons(params: {
  status: GifticonStatus;
  cursor?: string | null;
  limit?: number;
}): Promise<{
  items: MyGifticonsWire[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
  const { status, cursor, limit = 10 } = params;

  const res = await axios.get<GifticonsResponse>('/api/gifticons', {
    params: { status, limit, cursor: cursor ?? undefined },
  });
  if (res.data.status !== 'OK') {
    throw new Error(res.data.message || 'fetchMyGifticons failed');
  }

  const { items, cursor: nextCursor } = res.data.data;
  return { items, nextCursor, hasMore: nextCursor != null };
}
