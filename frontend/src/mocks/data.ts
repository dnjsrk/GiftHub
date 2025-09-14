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
