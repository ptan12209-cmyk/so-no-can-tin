import { create } from 'zustand';

interface PinState {
  isLocked: boolean;
  pin: string | null;
  unlock: () => void;
  lock: () => void;
  setPin: (newPin: string) => void;
  verifyPin: (input: string) => boolean;
}

const STORAGE_KEY = 'cantin-pin';

function getStoredPin(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEY);
}

export const usePinStore = create<PinState>((set, get) => ({
  isLocked: true,
  pin: null,

  unlock: () => set({ isLocked: false }),
  lock: () => set({ isLocked: true }),

  setPin: (newPin: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, newPin);
    }
    set({ pin: newPin });
  },

  verifyPin: (input: string) => {
    const stored = get().pin || getStoredPin();
    if (!stored) {
      // No PIN set yet — first time setup, save this as the PIN
      get().setPin(input);
      return true;
    }
    return input === stored;
  },
}));
