// utils/money.ts
// "12,000원", "12000원", "12,000", "12000", "12,000 원권" 등 숫자형
// "1만원", "1만 5천원", "5천 원", "3만5천", "1만5천원권" 등 한글형
export function parseKRWFromTitle(title: string): number | null {
  if (!title) return null;
  const t = title.replace(/\s+/g, ''); // 공백 제거(“1만 5천원” → “1만5천원”)

  // 1) 숫자형 우선 매칭
  const numMatch = t.match(/(\d{1,3}(?:,\d{3})+|\d+)(?:원)?(?:권)?/);
  if (numMatch) {
    const n = parseInt(numMatch[1].replace(/,/g, ''), 10);
    if (Number.isFinite(n) && n > 0) return n;
  }

  // 2) 한글형(만/천/백/십/일) 조합
  // 예) 1만5천원권, 3만5천, 5천원 등
  const m = t.match(/(?:(\d+)만)?(?:(\d+)천)?(?:(\d+)백)?(?:(\d+)십)?(?:(\d))?(?:원)?(?:권)?/);
  if (!m) return null;
  const [_, man, cheon, baek, sip, il] = m.map(x => (x ? parseInt(x, 10) : 0));
  const value =
    (man || 0) * 10000 +
    (cheon || 0) * 1000 +
    (baek || 0) * 100 +
    (sip || 0) * 10 +
    (il || 0);
  return value > 0 ? value : null;
}

// 금액권 여부는 "파싱 성공"으로 판정
export function isAmountCoupon(title: string): boolean {
  return parseKRWFromTitle(title) != null;
}
