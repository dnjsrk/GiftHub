import React, { useRef, useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { ImagePlus } from 'lucide-react';
// PWA를 통한 이미지 로딩
import { saveImage, getImageBlob } from '@/lib/db'; // 2) IndexedDB 헬퍼
import { ocrBlob, parseOCR } from '@/lib/ocr'; // 3) OCR 유틸
import { uploadGifticon } from '@/api/wallet';

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSuccess?: () => void; // 부모(보관함)에서 카운트/목록 새로고침
};

const WalletRegistModal: React.FC<Props> = ({ open, onOpenChange, onSuccess }) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageId, setImageId] = useState<string | null>(null);

  // 폼 값 (OCR 결과를 기본값으로 채움)
  const [brand, setBrand] = useState('');
  const [title, setTitle] = useState('');
  const [barcode, setBarcode] = useState('');
  const [expires, setExpires] = useState(''); // yyyy-mm-dd

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setPreviewUrl(null);
      setImageId(null);
      setBrand('');
      setTitle('');
      setBarcode('');
      setExpires('');
      setSubmitting(false);
      setErrorMsg(null);
    }
  }, [open]);

  const pickImage = () => fileRef.current?.click();

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreviewUrl(URL.createObjectURL(file));
    const id = await saveImage(file);     // IndexedDB에 저장(“로컬 보관” 모드도 대비)
    setImageId(id);

    try {
      const text = await ocrBlob(file);   // 프론트 OCR(선택)
      if (text) {
        const p = parseOCR(text);
        setBrand((v) => v || p.brand);
        setTitle((v) => v || p.productName);
        setBarcode((v) => v || p.barcode);
        setExpires((v) => v || p.expires);
      }
    } catch (_) { /* OCR 실패해도 무시(수동입력 가능) */ }
  };

  const onSubmit = async () => {
    setErrorMsg(null);

    if (!imageId) {
      setErrorMsg('이미지를 먼저 선택해 주세요.');
      return;
    }
    const blob = await getImageBlob(imageId);
    if (!blob) {
      setErrorMsg('이미지를 불러오지 못했습니다. 다시 선택해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      await uploadGifticon(blob); // 서버: OCR→S3→DB 저장
      onOpenChange(false);
      onSuccess?.();             // 부모에서 counts/목록 리프레시
    } catch (e: any) {
      setErrorMsg(e?.message ?? '등록에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setSubmitting(false);
    }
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
                  className="h-[440px] w-[240px] object-cover rounded-md"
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
            {/* brand/title/barcode/expires 입력들... */}
            {errorMsg && <p className="text-red-500">{errorMsg}</p>}

            <button disabled={submitting} onClick={onSubmit}>
              {submitting ? '등록 중…' : '등록하기'}
            </button>
          </section>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WalletRegistModal;
