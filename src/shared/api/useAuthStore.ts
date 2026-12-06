import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { authStorage } from './authStorage';

export type AuthTokens = { accessToken: string; refreshToken: string };
/** 로그인한 소셜 계정. 탈퇴할 때 카카오 · 네이버 연결 끊기(SDK)에 쓴다 */
export type AuthProvider = 'kakao' | 'naver' | 'apple';

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  deviceId: string | null;
  provider: AuthProvider | null;
  sessionId: number;
  setTokens: (tokens: AuthTokens, deviceId: string, provider: AuthProvider) => void;
  rotateTokens: (tokens: AuthTokens, sessionId: number) => void;
  clear: () => void;
};

// 자동 로그인: 토큰 · 기기 ID · 소셜 계정을 기기에 저장해 두고 앱을 다시 켜면 불러온다.
// 로그아웃 · 탈퇴(clear)하면 빈 값으로 덮어쓴다. sessionId 는 실행 중 요청 경합을 막는 값이라 저장하지 않는다.
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      deviceId: null,
      provider: null,
      sessionId: 0,
      setTokens: (tokens, deviceId, provider) =>
        set((state) => ({ ...tokens, deviceId, provider, sessionId: state.sessionId + 1 })),
      rotateTokens: (tokens, sessionId) =>
        set((state) => (state.sessionId === sessionId ? tokens : state)),
      clear: () =>
        set((state) => ({
          accessToken: null,
          refreshToken: null,
          deviceId: null,
          provider: null,
          sessionId: state.sessionId + 1,
        })),
    }),
    {
      // SecureStore 키는 영문 · 숫자 · . - _ 만 쓸 수 있다
      name: 'bakku.auth',
      version: 1,
      storage: createJSONStorage(() => authStorage),
      partialize: ({ accessToken, refreshToken, deviceId, provider }) => ({
        accessToken,
        refreshToken,
        deviceId,
        provider,
      }),
    },
  ),
);

/** 저장된 로그인 정보를 다 불러왔는지. 불러오기 전에는 로그인 여부를 판단하지 않는다 */
export function useAuthHydrated() {
  return useSyncExternalStore(
    (onChange) => useAuthStore.persist.onFinishHydration(onChange),
    () => useAuthStore.persist.hasHydrated(),
    // 웹 서버 렌더링에는 저장소가 없으니 '아직 안 불러옴'으로 그리고, 브라우저에서 불러온 뒤 그린다
    () => false,
  );
}
