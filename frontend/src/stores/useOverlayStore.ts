// stores/overlay.ts
import { create } from 'zustand';

// 모든 오버레이에 공통적으로 들어가는 속성
// id: 이 오버레이를 식별(닫기/토글 시 타겟팅).
// blocking: true면 백그라운드 스크롤락 등 “모달 같은” 차단 동작을 켬.
type OverlayBase = { id: string; blocking?: boolean };

// 모달 오버레이 데이터
// type으로 분기 렌더링에 사용.
// payload는 모달 내용(제목/메시지 등)을 전달할 때 쓰는 자유 필드.
export type ModalItem = OverlayBase & {
  type: 'modal';
  payload?: { title?: string; message?: string };
};

// 드롭다운용 데이터.
// anchorId가 있으면 렌더러에서 그 요소 위치를 기준으로 배치.
// group이 같은 드롭다운은 동시에 1개만 열리도록 하는 정책에 사용.
export type DropdownItem = OverlayBase & {
  type: 'dropdown';
  anchorId?: string; // 앵커 엘리먼트 id (선택)
  group?: string; // 같은 그룹 내 1개만 열기 (ex. "headerFilters")
};

// 바텀시트/사이드시트 같은 시트 타입도 확장 가능하게 마련.
export type SheetItem = OverlayBase & {
  type: 'sheet';
  side?: 'bottom' | 'left' | 'right';
};

// 세 타입의 유니온. 스택에는 이 유니온이 들어감.
export type OverlayItem = ModalItem | DropdownItem | SheetItem;

type OverlayState = {
  stack: OverlayItem[];
  open: (item: OverlayItem) => void;
  toggleDropdown: (
    id: string,
    opts?: Omit<DropdownItem, 'type' | 'id'>,
  ) => void;
  closeById: (id: string) => void;
  closeTop: () => void;
  closeAll: () => void;

  // 편의 getter
  isOpen: (id: string) => boolean;
  top: () => OverlayItem | undefined;
};

export const useOverlayStore = create<OverlayState>((set, get) => ({
  stack: [],

  open: (item) =>
    set((s) => {
      // 같은 group의 dropdown은 1개만 유지
      if (item.type === 'dropdown' && item.group) {
        const filtered = s.stack.filter(
          (it) =>
            !(
              it.type === 'dropdown' &&
              (it as DropdownItem).group === item.group
            ),
        );
        return { stack: [...filtered, item] };
      }
      return { stack: [...s.stack, item] };
    }),

  toggleDropdown: (id, opts) => {
    const { stack } = get();
    const exists = stack.find((it) => it.type === 'dropdown' && it.id === id);
    if (exists) {
      set({ stack: stack.filter((it) => it !== exists) });
    } else {
      get().open({ type: 'dropdown', id, blocking: false, ...opts });
    }
  },

  closeById: (id) =>
    set((s) => ({ stack: s.stack.filter((it) => it.id !== id) })),
  closeTop: () => set((s) => ({ stack: s.stack.slice(0, -1) })),
  closeAll: () => set({ stack: [] }),

  isOpen: (id) => !!get().stack.find((it) => it.id === id),
  top: () => {
    const { stack } = get();
    return stack[stack.length - 1];
  },
}));
