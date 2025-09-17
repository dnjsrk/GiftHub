import React, { useEffect, useRef, useState } from 'react';
import MapLabel from '@/components/map/MapLabel';

declare global {
  interface Window {
    kakao: any;
  }
}

const MapMainPage: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<'gifticon' | 'affiliate'>('gifticon');

  useEffect(() => {
    const script = document.createElement('script');
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${
      import.meta.env.VITE_KAKAO_MAP_API_KEY
    }&autoload=false`;
    script.async = true;

    script.onload = () => {
      window.kakao.maps.load(() => {
        if (!mapRef.current) return;
        const map = new window.kakao.maps.Map(mapRef.current, {
          center: new window.kakao.maps.LatLng(37.501422, 127.039539),
          level: 3,
        });
        new window.kakao.maps.Marker({
          position: new window.kakao.maps.LatLng(37.501422, 127.039539),
          map,
        });
      });
    };

    document.head.appendChild(script);
  }, []);

  return (
    <div className="relative w-full" style={{ height: '85dvh' }}>
      <div ref={mapRef} className="absolute inset-0 z-0" />

      <div
        className="absolute left-0 right-0 flex justify-center z-20 pointer-events-none"
        style={{ top: 'calc(env(safe-area-inset-top) + 16px)' }}
      >
        {/* 상단 버튼 */}
        <div className="pointer-events-auto">
          <MapLabel selected={label} onSelect={setLabel} />
        </div>
      </div>
    </div>
  );
};

export default MapMainPage;
