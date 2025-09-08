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
