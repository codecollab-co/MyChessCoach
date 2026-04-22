import { create } from "zustand";
import type { Notification } from "../types";

export interface AppUser {
  id: string;
  firebaseUid: string;
  email: string;
  displayName: string;
  avatarUrl: string;
}

interface UserStore {
  user: AppUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  notifications: Notification[];
  setUser: (user: AppUser | null) => void;
  setLoading: (loading: boolean) => void;
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;
  unreadCount: () => number;
}

export const useUserStore = create<UserStore>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  notifications: [],
  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
    })),
  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    })),
  unreadCount: () => get().notifications.filter((n) => !n.read).length,
}));
