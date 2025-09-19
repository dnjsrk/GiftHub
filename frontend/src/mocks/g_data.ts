import type { PostWire, MenuPriceHistoryWire } from '@/api/post';
import { myGifticonsMock, type GifticonApiItem } from './data';
import type { BrandNameWire, MyGifticonsWire } from '@/api/map';
import type { UserDataWire } from '@/api/mypage';

type UserRecord = {
  user_id: number;
  nickname: string;
};

export type PostRecord = {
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

const nowIso = () => new Date().toISOString();

// 데모 유저/기프티콘 저장소
export const usersStore: UserRecord[] = [{ user_id: 1, nickname: '응가' }];
export const postRecordsRef: PostRecord[] = [];
let postPk = 2000;

// 인증 유저 확인
export const resolveUserFromAuth = (
  authHeader: string | null,
): UserRecord | null => {
  if (!authHeader) return null;
  return usersStore.find((u) => u.user_id === 1) ?? null;
};

export const toWire = (rec: PostRecord): PostWire => ({
  post_id: rec.post_id,
  menu_image_url: rec.menu_image_url,
  menu_name: rec.menu_name,
  menu_description: rec.menu_description,
  menu_price: rec.menu_price,
  post_price: rec.post_price,
  people_count: rec.people_count,
  is_active: rec.is_active,
  created_at: rec.created_at,
  modified_at: rec.modified_at,
  total_offered_price: rec.total_offered_price,
});

// gifticon → post 생성
export const makePostFromGifticon = (
  userId: number,
  gifticonId: number,
  postPrice: number,
): PostWire => {
  // 사용자 조회
  const user = usersStore.find((u) => u.user_id === userId);
  if (!user) throw new Error('사용자를 찾을 수 없습니다.');

  // 기프티콘 조회
  const gifticon: GifticonApiItem | undefined = myGifticonsMock.available.find(
    (g) => g.id === gifticonId,
  );
  if (!gifticon) throw new Error('기프티콘을 찾을 수 없습니다.');

  // 거래글 등록
  const createdAt = nowIso();
  const record: PostRecord = {
    post_id: ++postPk,
    brand_id: gifticon.brand_id,
    brand_name: gifticon.brand_name,
    menu_image_url: gifticon.image_url,
    menu_name: gifticon.title,
    menu_description: gifticon.description ?? '',
    menu_price: gifticon.price,
    post_price: postPrice,
    people_count: 1,
    is_active: true,
    created_at: createdAt,
    modified_at: createdAt,
    total_offered_price: 0,
  };

  postRecordsRef.push(record);
  return toWire(record);
};

// 차트
export const menuPriceHistoryMock: MenuPriceHistoryWire = {
  today_average_price: 3750,
  ai_recommend_price: 3600,
  history: [
    { date: '2025-09-04', average_price: 3860 },
    { date: '2025-09-05', average_price: 3800 },
    { date: '2025-09-06', average_price: 3600 },
    { date: '2025-09-07', average_price: 3750 },
    { date: '2025-09-08', average_price: 3650 },
    { date: '2025-09-09', average_price: 3420 },
    { date: '2025-09-10', average_price: 3800 },
  ],
};

//------지도-------

// 지도(브랜드 이름)
export const brandNameMock: BrandNameWire[] = [
  {
    brand_id: 1,
    brand: '스타벅스',
  },
  {
    brand_id: 2,
    brand: 'bhc',
  },
  {
    brand_id: 3,
    brand: '투썸플레이스',
  },
];

// 자도(브랜드 별 기프티콘)
export const myGifticonsByBrandMock: MyGifticonsWire[] = [
  {
    id: 1,
    post_id: null,
    image_url: 's3://giftom/americano.jpg',
    brand: '스타벅스',
    title: '아메리카노 2잔',
    expires_at: '2025-09-11',
  },
  {
    id: 2,
    post_id: null,
    image_url: 's3://giftom/americano.jpg',
    brand: '스타벅스',
    title: '아메리카노 2잔',
    expires_at: '2025-09-11',
  },
];

//------마이페이지-------
export const userDataMock: UserDataWire = {
  user_id: 1,
  name: '조수인',
  email: 'chosuin0826@naver.com',
  balance: 30000,
  created_at: '2024-01-15T10:30:00',
};
