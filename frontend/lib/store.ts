import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  role: string;
}

interface AppState {
  // Auth State
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;

  // Web3 State
  walletAddress: string | null;
  walletConnected: boolean;
  connectWallet: (address: string) => void;
  disconnectWallet: () => void;

  // UI State
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null, walletAddress: null, walletConnected: false }),

      walletAddress: null,
      walletConnected: false,
      connectWallet: (address) => set({ walletAddress: address, walletConnected: true }),
      disconnectWallet: () => set({ walletAddress: null, walletConnected: false }),

      sidebarOpen: false,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    }),
    {
      name: 'agentcourt-storage',
    }
  )
);
