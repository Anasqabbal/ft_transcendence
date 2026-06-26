import { create } from 'zustand';
import { api } from '@/lib/api'; 

interface User {
  user_id: number;
  username: string;
  email: string;

  loses: number;
  wins: number;
  level: number;
  points: number;
  rank: number;

  l_loses: number;
  l_wins: number;
  l_level: number;
  l_points: number;
  l_rank: number;

  t_loses: number;
  t_wins: number;
  t_level: number;
  t_points: number;
  t_rank: number;

  img?: string | null;
  banner?: string | null;
  intra_auth?: boolean;
}

export interface UserState {
  user: User | null;
  isLoading: boolean;
  cacheKey: number;
  fetchUser: () => Promise<void>;
  logout: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoading: true,
  cacheKey: Date.now(),
  fetchUser: async () => {
    if (get().user) return;

    if (typeof window !== "undefined" && window.location.pathname.includes("/user-m")) {
      set({ isLoading: false, user: null });
      return;
    }

    set({ isLoading: true });
    try {
      const res = await api.get("/me");
      set({ user: res.data.user, isLoading: false, cacheKey: Date.now() });
    } catch {
      set({ user: null, isLoading: false });
    }
  },

  logout: () => {
    set({ user: null, isLoading: false, cacheKey: Date.now() });
  },
}));