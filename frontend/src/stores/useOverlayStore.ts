import { create } from "zustand";

export const useOverlayStore = create(){
    // 상태
    isDropdownOpen: false,

    // 액션
    setIsDropdownOpen()
}