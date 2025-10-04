import { create } from "zustand";

interface AuthState {
  user: EpochChat.Auth.AuthResult | null;
  setUser: (user: EpochChat.Auth.AuthResult | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
