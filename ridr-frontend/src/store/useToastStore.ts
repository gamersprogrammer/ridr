import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

interface ToastState {
  message: string | null;
  type: ToastType;
  isOpen: boolean;
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  hideToast: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  type: 'success',
  isOpen: false,

  showToast: (message, type = 'success', duration = 4000) => {
    set({ message, type, isOpen: true });

    // Automatically trigger dismissal window sequence
    setTimeout(() => {
      set({ isOpen: false });
    }, duration);
  },

  hideToast: () => set({ isOpen: false })
}));