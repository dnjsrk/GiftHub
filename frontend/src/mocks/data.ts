// 1. 호출 테스트용 데이터
export const testMock = {
  message: 'api 호출 성공데이터 반환!',
};

export const paramTestMock = [
  { id: 1, message: '1번 파라미터가 있는 api 호출 성공데이터 반환!' },
  { id: 2, message: '2번 파라미터가 있는 api 호출 성공데이터 반환!' },
  { id: 3, message: '3번 파라미터가 있는 api 호출 성공데이터 반환!' },
] as const;

export type ParamItem = (typeof paramTestMock)[number]; // { id: number; message: string }

// 개인 보관함 / 오승언 / 내 기프티콘 목록 조회 / GET요청
// /api/gifticons
// /mocks/data.ts
export type GifticonApiItem = {
  id: number;
  image_url: string;
  brand: string;
  title: string;
  expires_at: string; // YYYY-MM-DD
};

export const myGifticonsMock: Record<
  'available' | 'for_sale' | 'used',
  GifticonApiItem[]
> = {
  available: [
    {
      id: 1,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능1',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 2,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능2',
      title: '아메리카노 2잔',
      expires_at: '2025-09-29',
    },
    {
      id: 3,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능3',
      title: '아메리카노 2잔',
      expires_at: '2025-09-28',
    },
    {
      id: 4,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능4',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 5,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능5',
      title: '아메리카노 2잔',
      expires_at: '2025-09-29',
    },
    {
      id: 6,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능6',
      title: '아메리카노 2잔',
      expires_at: '2025-09-28',
    },
    {
      id: 7,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능7',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 8,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능8',
      title: '아메리카노 2잔',
      expires_at: '2025-09-29',
    },
    {
      id: 9,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능9',
      title: '아메리카노 2잔',
      expires_at: '2025-09-28',
    },
    {
      id: 10,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능10',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 11,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능11',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 12,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능12',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 13,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능13',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 14,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능14',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 15,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능15',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 16,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능16',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 17,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능17',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 18,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능18',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 19,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능19',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 20,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능20',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 21,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능21',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 22,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능22',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 23,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능23',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 24,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능24',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    {
      id: 25,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매가능25',
      title: '아메리카노 2잔',
      expires_at: '2025-09-30',
    },
    // ...원하면 더 추가
  ],
  for_sale: [
    {
      id: 31,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중31',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 32,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중32',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 33,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중33',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 34,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중34',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 35,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중35',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 36,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중36',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 37,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중37',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 38,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중38',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 39,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중39',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 40,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중40',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 41,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중41',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 42,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중42',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 43,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중43',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 44,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중44',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 45,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중45',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 46,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중46',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 47,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중47',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 48,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중48',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 49,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중49',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 50,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중50',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 51,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중51',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 52,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중52',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 53,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중53',
      title: '아메리카노 1잔',
      expires_at: '2025-09-20',
    },
    {
      id: 54,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중54',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    {
      id: 55,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 판매중55',
      title: '아메리카노 1잔',
      expires_at: '2025-09-19',
    },
    // ...
  ],
  used: [
    {
      id: 61,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료61',
      title: '아메리카노 Tall',
      expires_at: '2025-09-10',
    },
    {
      id: 62,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료62',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 63,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료63',
      title: '아메리카노 Tall',
      expires_at: '2025-09-10',
    },
    {
      id: 64,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료64',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 65,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료65',
      title: '아메리카노 Tall',
      expires_at: '2025-09-10',
    },
    {
      id: 66,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료66',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 67,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료67',
      title: '아메리카노 Tall',
      expires_at: '2025-09-10',
    },
    {
      id: 68,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료68',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 69,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료69',
      title: '아메리카노 Tall',
      expires_at: '2025-09-10',
    },
    {
      id: 70,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료70',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 71,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료71',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 72,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료72',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 73,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료73',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 74,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료74',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 75,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료75',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 76,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료76',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 77,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료77',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 78,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료78',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 79,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료79',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 80,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료80',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 81,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료81',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 82,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료82',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 83,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료83',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 84,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료84',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    {
      id: 85,
      image_url: 's3://giftom/americano.jpg',
      brand: '스타벅스 사용완료85',
      title: '아메리카노 Tall',
      expires_at: '2025-09-09',
    },
    // ...
  ],
};

// 알림/장준우/알림 목록 조회 / GET요청
// /api/notifications
import type { NotificationWire } from '@/api/alert';

export const notificationsMock = [
  { id: 'n1', kind: 'expiry', productName: '아이스 아메리카노', daysLeft: 7 },
  { id: 'n2', kind: 'expiry', productName: '아이스 아메리카노', daysLeft: 1 },
  {
    id: 'n3',
    kind: 'deal',
    productName: '아이스 아메리카노',
    registPrice: 4500,
    dealPrice: 4000,
  },
  {
    id: 'n4',
    kind: 'status',
    productName: '아이스 아메리카노',
    status: 'completed',
  },
  {
    id: 'n5',
    kind: 'status',
    productName: '아이스 아메리카노',
    status: 'rejected',
  },
] satisfies NotificationWire[];

// --------------------------------------------------------

// 마이페이지/사용자 정보 조회 / GET요청
// /api/user/profile
import type { UserProfile, Fork, UserBalance } from '@/api/mypage';

export const userProfileMock: UserProfile = {
  id: 1,
  nickname: '응가',
  email: 'gifthub@gmail.com',
};

// 마이페이지/찔러보기한 조회 / GET요청
// /api/user/fork
export const forkMock: Fork[] = [
  {
    id: 1,
    image_url: '/src/assets/item/americano.png',
    brand: '스타벅스',
    title: '아이스 아메리카노',
    expires_at: '2025-09-27',
  },
  {
    id: 2,
    image_url: '/src/assets/item/americano.png',
    brand: '스타벅스',
    title: '아이스 아메리카노 2잔',
    expires_at: '2025-09-28',
  },
  {
    id: 3,
    image_url: '/src/assets/item/americano.png',
    brand: '스타벅스',
    title: '아이스 아메리카노 3잔',
    expires_at: '2025-09-29',
  },
  {
    id: 4,
    image_url: '/src/assets/item/americano.png',
    brand: '스타벅스',
    title: '아이스 아메리카노 4잔',
    expires_at: '2025-09-30',
  },
];

// 마이페이지/잔여금액 조회 / GET요청
// /api/user/balance
export const userBalanceMock: UserBalance = {
  balance: 15000,
};
