import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      userInfo: null,
      isSignedIn: false,

      loginUser: (userData) => set({ 
        userInfo: userData, 
        isSignedIn: true 
      }),

      logoutUser: async () => {
        set({ userInfo: null, isSignedIn: false });
        
        try {
          const response = await fetch('/api/auth/signout', { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
          });
          
          if (!response.ok) {
            console.warn("Backend failed to clear cookie completely, but client memory was flushed.");
          }
        } catch (error) {
          console.error("Network error while dispatching signout request:", error);
        }
      }
    }),
    {
      name: 'querydb_user_session', 
      storage: createJSONStorage(() => localStorage),
    }
  )
);