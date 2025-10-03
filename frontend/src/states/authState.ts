import { create } from "zustand";

interface AuthState {
  user: kocXyz.User | null;
  setUser: (user: kocXyz.User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
