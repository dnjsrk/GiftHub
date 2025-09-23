// utils/money.ts
export function parseKRWFromTitle(title: string): number | undefined {
  if (!title) return undefined;
  const t = title.replace(/\s+/g, ''); // 공백 제거

  // 1) 한글형: …원 / …원권 으로 끝나는 부분을 문장 안에서 찾음
  // 예) 모바일상품권1만5천원권, 5천원, 3만5천원 등
  const hangul = t.match(
    /(?:(\d+)만)?(?:(\d+)천)?(?:(\d+)백)?(?:(\d+)십)?(?:(\d))?원(?:권)?/,
  );
  if (hangul) {
    const [, man, cheon, baek, sip, il] = hangul.map((v) =>
      v ? parseInt(v, 10) : 0,
    );
    const value =
      (man || 0) * 10000 +
      (cheon || 0) * 1000 +
      (baek || 0) * 100 +
      (sip || 0) * 10 +
      (il || 0);
    if (value > 0) return value;
  }

  // 2) 숫자형: 12000원 / 12,000원 / 12000원권 (문장 내부)
  // 날짜/일자 같은 숫자 오탐 방지를 위해 '원' 또는 '원권'을 필수로 요구
  const num = t.match(/(\d{1,3}(?:,\d{3})+|\d+)원(?:권)?/);
  if (num) {
    const n = parseInt(num[1].replace(/,/g, ''), 10);
    if (Number.isFinite(n) && n > 0) return n;
  }

  return undefined;
}

export const isAmountCoupon = (title: string) =>
  parseKRWFromTitle(title) != null;
