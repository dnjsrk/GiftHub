import React, { useEffect, useState } from 'react';
import AlertItem from '../components/alert/AlertItem';
import { fetchNotifications, respondDeal } from '@/api/alert';

// Alert 유형에 대한 타입 정의
type Alert =
  | { kind: 'expiry'; daysLeft: number; productName?: string } // 만료알림은 잔여일수와 상품이름
  | {
      kind: 'deal'; // 거래 제안은
      registPrice: number; // 등록된 가격과
      dealPrice: number; // 제안온 가격과
      productName?: string; // 상품이름
      onAccept?: () => void; // 수락할지
      onReject?: () => void; // 거절할지
    }
  | { kind: 'status'; status: 'completed' | 'rejected'; productName?: string }; // 거절되었거나 완료된 경우 해당 상태를 받고 상품이름 표시

const AlertPage = () => {
  // 받은 알림을 set 해주고 해당 페이지에서 상태관리함
  const [items, setItems] = useState<Alert[]>([]);

  // 최초 페이지 로딩시 비동기적으로 알림 정보를 수신하고 data에서의 kind를 바탕으로 표시할 정보를 분개한다.
  useEffect(() => {
    (async () => {
      const dtos = await fetchNotifications();
      const mapped: Alert[] = dtos.map((d) => {
        switch (d.kind) {
          case 'expiry':
            return {
              kind: 'expiry',
              daysLeft: d.daysLeft,
              productName: d.productName,
            };
          case 'deal': {
            const onAccept = () => respondDeal(d.id, 'accept');
            const onReject = () => respondDeal(d.id, 'reject');
            return {
              kind: 'deal',
              registPrice: d.registPrice,
              dealPrice: d.dealPrice,
              productName: d.productName,
              onAccept,
              onReject,
            };
          }
          case 'status':
            return {
              kind: 'status',
              status: d.status,
              productName: d.productName,
            };
        }
      });
      setItems(mapped); // 분리되어 맵핑된 항목들을 Item에 담아주고
    })();
  }, []);

  return (
    <>
      {/* items의 항목들을 AlertItem의 컴포넌트를 통해 렌더링한다 */}
      {items.map((a, i) => (
        <AlertItem key={i} alert={a} />
      ))}
    </>
  );
};

export default AlertPage;
