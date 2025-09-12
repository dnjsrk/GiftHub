import React, { useMemo, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperType } from 'swiper';
import { Pagination, A11y } from 'swiper/modules';
import Button from '../../components/common/Button';
import 'swiper/css';
import 'swiper/css/pagination';

import ob1 from '../../assets/OnBoarding/onboarding1-1.png';
import ob2 from '../../assets/OnBoarding/onboarding2.png';
import ob3 from '../../assets/OnBoarding/onboarding3.png';
import ob4 from '../../assets/OnBoarding/onboarding4.png';

export type OnboardingSlide = {
  id: string | number;
  image: string;
  description1?: string;
  description2?: string;
};

export type OnBoardingOneProps = {
  slides?: OnboardingSlide[];
  onLogin?: () => void;
  className?: string;
};

const DEFAULT_SLIDES = [
  { id: 1, image: ob1 },
  {
    id: 2,
    image: ob2,
    description1: '필요할 때 바로',
    description2: '기프티콘 사용',
  },
  {
    id: 3,
    image: ob3,
    description1: '위치 기반 지도에서',
    description2: '사용처 확인',
  },
  {
    id: 4,
    image: ob4,
    description1: '싸피생끼리',
    description2: '안전한 거래',
  },
];

const OnBoardingOne: React.FC<OnBoardingOneProps> = ({ slides, onLogin }) => {
  const data = useMemo(
    () => (slides && slides.length ? slides : DEFAULT_SLIDES),
    [slides],
  );
  const swiperRef = useRef<SwiperType | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="fixed inset-0 flex flex-col bg-green-50">
      <main className="flex-1 px-5 pt-4 pb-2">
        <Swiper
          modules={[A11y]}
          slidesPerView={1}
          className="w-full h-full"
          onSlideChange={(s) => setActiveIndex(s.activeIndex)}
        >
          {data.map((s) => (
            <SwiperSlide key={s.id}>
              <div className="h-full flex flex-col items-center justify-center">
                <div className="w-[280px] max-w-[70vw] mb-10">
                  <img
                    src={s.image}
                    alt={s.image}
                    className="w-full h-full object-contain"
                  />
                </div>

                {(s.description1 || s.description2) && (
                  <div className="text-center mb-3">
                    {s.description1 && (
                      <p className="title-1 font-black ">{s.description1}</p>
                    )}
                    {s.description2 && (
                      <p className="title-1 font-black ">{s.description2}</p>
                    )}
                  </div>
                )}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </main>

      <footer className="px-5 pb-10 flex-shrink-0">
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-2 p-6">
            {data.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === activeIndex
                    ? 'bg-[var(--primary)]'
                    : 'bg-black opacity-20'
                }`}
              />
            ))}
          </div>

          <Button
            variant="primary"
            size="l"
            className="w-[350px]"
            onClick={() => {}}
            children="확인하기"
          />
        </div>
      </footer>
    </div>
  );
};

export default OnBoardingOne;
