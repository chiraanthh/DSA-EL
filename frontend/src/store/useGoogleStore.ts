import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface GoogleStore {
    accessToken: string | null;
    autoSyncEnabled: boolean;
    setAccessToken: (token: string | null) => void;
    setAutoSyncEnabled: (enabled: boolean) => void;
}

export const useGoogleStore = create<GoogleStore>()(
    persist(
        (set) => ({
            accessToken: null,
            autoSyncEnabled: false,
            setAccessToken: (token) => set({ accessToken: token }),
            setAutoSyncEnabled: (enabled) => set({ autoSyncEnabled: enabled }),
        }),
        {
            name: 'google-store',
        }
    )
);
