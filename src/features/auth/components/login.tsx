import { Modal } from '@/shared/components/display/Modal';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { useAuthStore } from '@/shared/api/useAuthStore';
import { signInWithNaverOnIos } from '../api/naverIosLogin';
import {
  type SocialCredential,
  type SocialProvider,
  socialLogin,
  SocialLoginRestrictedError,
} from '../api/socialLogin';
import { useSignupStore } from '../store/useSignupStore';
import { enterMainAfterAuth } from '../utils/enterMainAfterAuth';
import LoginLayout from './LoginLayout';

const restrictionMessages = {
  MEMBER_002: {
    title: '아직 다시 가입할 수 없어요',
    description: '탈퇴 후 7일이 지나야 같은 계정으로 다시 가입할 수 있어요.',
  },
  MEMBER_003: {
    title: '이용이 정지된 계정이에요',
    description:
      '운영 정책 위반이 반복되어 이용이 정지되었어요. 이의가 있으면 고객 지원 이메일로 문의해 주세요',
  },
};

// 웹에서는 Apple 로그인 버튼을 보여주기만 하고, 누르면 앱에서 이용하라고 안내한다
// (expo-apple-authentication 은 iOS 전용이라 웹에서는 로그인할 수 없다)
const APPLE_WEB_NOTICE = {
  title: 'Apple 로그인은 앱에서 이용할 수 있어요',
  description: 'iPhone 의 바꾸 앱에서 Apple 로 시작해 주세요.',
};

export default function Login() {
  const router = useRouter();
  const [restrictionCode, setRestrictionCode] = useState<SocialLoginRestrictedError['code'] | null>(
    null,
  );
  const [appleWebNoticeVisible, setAppleWebNoticeVisible] = useState(false);
  const notice =
    (restrictionCode ? restrictionMessages[restrictionCode] : undefined) ??
    (appleWebNoticeVisible ? APPLE_WEB_NOTICE : undefined);
  const closeNoticeModal = () => {
    setRestrictionCode(null);
    setAppleWebNoticeVisible(false);
  };
  // Apple 로그인은 iOS 에서만 지원된다 (Android · 웹은 false). 웹은 버튼만 보여준다.
  const [appleAvailable, setAppleAvailable] = useState(false);
  const showAppleButton = appleAvailable || Platform.OS === 'web';
  useEffect(() => {
    AppleAuthentication.isAvailableAsync()
      .then(setAppleAvailable)
      .catch(() => setAppleAvailable(false));
  }, []);
  const authenticate = async (provider: SocialProvider, credential: SocialCredential) => {
    const result = await socialLogin(provider, credential).catch((error: unknown) => {
      if (!(error instanceof SocialLoginRestrictedError)) throw error;
      setRestrictionCode(error.code);
      return null;
    });
    if (!result) return;
    const { signupToken, accessToken, refreshToken, deviceId } = result;
    const signup = useSignupStore.getState();
    if (signupToken) {
      signup.reset();
      signup.setSignupSession({ signupToken, deviceId, provider });
      useAuthStore.getState().clear();
      router.push('/(auth)/terms');
      return;
    }
    if (accessToken && refreshToken) {
      signup.reset();
      useAuthStore.getState().setTokens({ accessToken, refreshToken }, deviceId, provider);
      enterMainAfterAuth();
      return;
    }
    throw new Error('서버에서 로그인 정보를 받지 못했습니다.');
  };
  const handleKakaoLogin = async () => {
    console.log('[DBG-auth] kakao pressed');
    try {
      const { login } = await import('@react-native-seoul/kakao-login');
      console.log('[DBG-auth] kakao module loaded');
      const { accessToken } = await login();
      console.log('[DBG-auth] kakao login done');
      await authenticate('kakao', { socialAccessToken: accessToken });
    } catch (error: unknown) {
      console.log('[DBG-auth] kakao error', error instanceof Error ? error.message : error);
      Alert.alert(
        '카카오 로그인 실패',
        error instanceof Error ? error.message : '잠시 후 다시 시도해 주세요.',
      );
    }
  };
  const handleNaverLogin = async () => {
    try {
      const consumerKey = process.env.EXPO_PUBLIC_NAVER_CLIENT_ID;
      const consumerSecret = process.env.EXPO_PUBLIC_NAVER_CLIENT_SECRET;
      if (!consumerKey || !consumerSecret) {
        Alert.alert(
          '네이버 로그인',
          '네이버 로그인 Client ID와 Client Secret 설정을 확인해 주세요.',
        );
        return;
      }
      if (Platform.OS === 'ios') {
        const accessToken = await signInWithNaverOnIos(consumerKey, consumerSecret);
        if (accessToken) await authenticate('naver', { socialAccessToken: accessToken });
        return;
      }

      const { default: NaverLogin } = await import('@react-native-seoul/naver-login');
      NaverLogin.initialize({
        appName: 'Bakku',
        consumerKey,
        consumerSecret,
        // app.config.ts 의 NAVER_LOGIN_URL_SCHEME · 네이버 개발자센터 iOS URL Scheme 과 같은 값
        serviceUrlSchemeIOS: 'bakkunaverlogin',
        // 네이버 앱이 있으면 앱으로 먼저 로그인한다
        // disableNaverAppAuthIOS: false,
        // iOS에서는 앱 내 네이버 인증 화면을 사용한다.
        disableNaverAppAuthIOS: true,
      });
      // SDK에 저장된 토큰이 있으면 인증 화면 없이 성공할 수 있다.
      await NaverLogin.logout();
      const { successResponse, failureResponse } = await NaverLogin.login();
      if (successResponse?.accessToken) {
        await authenticate('naver', { socialAccessToken: successResponse.accessToken });
        return;
      }
      if (failureResponse?.isCancel) return;
      Alert.alert('네이버 로그인 실패', failureResponse?.message ?? '잠시 후 다시 시도해 주세요.');
    } catch (error: unknown) {
      Alert.alert(
        '네이버 로그인 실패',
        error instanceof Error ? error.message : '잠시 후 다시 시도해 주세요.',
      );
    }
  };
  const handleAppleLogin = async () => {
    if (Platform.OS === 'web') {
      setAppleWebNoticeVisible(true);
      return;
    }
    try {
      const { identityToken, authorizationCode } = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
      });
      if (!identityToken || !authorizationCode) {
        throw new Error('Apple 로그인 정보를 받지 못했습니다.');
      }
      await authenticate('apple', { identityToken, authorizationCode });
    } catch (error: unknown) {
      if ((error as { code?: string } | null)?.code === 'ERR_REQUEST_CANCELED') return;
      Alert.alert(
        'Apple 로그인 실패',
        error instanceof Error ? error.message : '잠시 후 다시 시도해 주세요.',
      );
    }
  };
  return (
    <>
      <LoginLayout
        onKakao={handleKakaoLogin}
        onNaver={handleNaverLogin}
        onApple={showAppleButton ? handleAppleLogin : undefined}
      />
      <Modal
        visible={notice !== undefined}
        title={notice?.title}
        description={notice?.description}
        maxWidth={311}
        primary={{ label: '확인', onPress: closeNoticeModal }}
        onRequestClose={closeNoticeModal}
      />
    </>
  );
}
