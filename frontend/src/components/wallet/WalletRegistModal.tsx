import React, { useRef, useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { ImagePlus } from 'lucide-react';
// PWA를 통한 이미지 로딩
import { saveImage } from '@/lib/db'; // 2) IndexedDB 헬퍼
import { ocrBlob, parseOCR } from '@/lib/ocr'; // 3) OCR 유틸

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
};

const WalletRegistModal: React.FC<Props> = ({ open, onOpenChange }) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageId, setImageId] = useState<string | null>(null);

  // 폼 값 (OCR 결과를 기본값으로 채움)
  const [brand, setBrand] = useState('');
  const [title, setTitle] = useState('');
  const [barcode, setBarcode] = useState('');
  const [expires, setExpires] = useState(''); // yyyy-mm-dd

  useEffect(() => {
    if (!open) {
      setPreviewUrl(null);
      setImageId(null);
      setBrand('');
      setTitle('');
      setBarcode('');
      setExpires('');
    }
  }, [open]);

  const pickImage = () => fileRef.current?.click();

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1) 미리보기
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    // 2) IndexedDB 저장 (Blob 그대로)
    const id = await saveImage(file);
    setImageId(id);

    // 3) OCR + 파싱
    const text = await ocrBlob(file); // 전체 OCR 텍스트
    const parsed = parseOCR(text); // { brand, productName, barcode, expires }
    setBrand((v) => v || parsed.brand);
    setTitle((v) => v || parsed.productName);
    setBarcode((v) => v || parsed.barcode);
    setExpires((v) => v || parsed.expires);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="radius-l bg-[var(--bg-1)] text-1 border border-[var(--divider-1)] p-0 pt-2 pb-6 w-[360px]">
          <DialogHeader>
            <DialogTitle className="flex justify-center label-l text-1 my-4">
              기프티콘 등록하기
            </DialogTitle>
            <div
              role="button"
              onClick={pickImage}
              className="flex flex-col items-center gap-[12px] border-b-1 p-xl cursor-pointer"
            >
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="preview"
                  className="h-[140px] w-[240px] object-cover rounded-md"
                />
              ) : (
                <>
                  <ImagePlus size={52} />
                  <p>이미지 불러오기</p>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*" // 갤러리 우선, 카메라는 나중에
                hidden
                onChange={onFileChange}
              />
            </div>
          </DialogHeader>
          <section className="flex flex-col gap-[8px] px-[24px] pt-[12px]">
            <div className="flex justify-between items-center gap-4">
              <span>브랜드</span>
              <input
                className="flex-1 border rounded px-2 py-1"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="브랜드를 입력해주세요"
              />
            </div>
            <div className="flex justify-between items-center gap-4">
              <span>제품명</span>
              <input
                className="flex-1 border rounded px-2 py-1"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="메뉴명을 입력해주세요"
              />
            </div>
            <div className="flex justify-between items-center gap-4">
              <span>바코드</span>
              <input
                className="flex-1 border rounded px-2 py-1"
                inputMode="numeric"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="1111 2222 3333 4444"
              />
            </div>
            <div className="flex justify-between items-center gap-4">
              <span>유효기간</span>
              <input
                className="flex-1 border rounded px-2 py-1"
                type="date"
                value={expires}
                onChange={(e) => setExpires(e.target.value)}
              />
            </div>
          </section>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WalletRegistModal;
