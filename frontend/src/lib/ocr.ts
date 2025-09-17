// src/lib/ocr.ts
import { createWorker } from 'tesseract.js';

// 1) 워커 싱글턴
let workerPromise: Promise<any> | null = null;
async function getWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const worker = await createWorker({
        logger: (m) => console.log('[ocr]', m),
      });
      await worker.loadLanguage('kor+eng');
      await worker.initialize('kor+eng');
      return worker;
    })();
  }
  return workerPromise;
}

// 2) Blob OCR
export async function ocrBlob(blob: Blob) {
  const worker = await getWorker();
  const {
    data: { text },
  } = await worker.recognize(blob);
  return text;
}

// 3) 간단 파서 (브랜드/제품/바코드/유효기간)
export function parseOCR(text: string) {
  const plain = text.replace(/\s+/g, ' ').trim();

  const barcode =
    (plain.match(/(?:\d[\s-]?){12,18}/g) || [])
      .map((s) => s.replace(/\D/g, ''))
      .find((s) => s.length >= 12 && s.length <= 18) || '';

  const d1 = plain.match(/\b(20\d{2})[.\-/ ]?(\d{1,2})[.\-/ ]?(\d{1,2})\b/);
  const d2 = plain.match(/\b(\d{2})[.\-/ ]?(\d{1,2})[.\-/ ]?(\d{1,2})\b/);
  let expires = '';
  if (d1) {
    const [, y, m, d] = d1;
    expires = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  } else if (d2) {
    let [, y, m, d] = d2;
    if (y.length === 2) y = '20' + y;
    expires = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  const BRANDS = [
    '스타벅스',
    '투썸플레이스',
    '파리바게뜨',
    '배달의 민족',
    'CU',
    '메가커피',
    '베스킨라빈스',
  ];
  const brand = BRANDS.find((b) => plain.includes(b)) || '';

  // 아주 단순한 제품명 추정: 브랜드 단어 제외, 한글 2자 이상 토큰 중 앞쪽 몇 개
  const productName = plain
    .split(/[ ]+/)
    .filter((w) => /[가-힣]{2,}/.test(w) && !BRANDS.includes(w))
    .slice(0, 3)
    .join(' ');

  return { brand, productName, barcode, expires };
}
