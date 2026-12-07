import axios from 'axios';
import { uuid } from 'expo';
import { openAuthSessionAsync } from 'expo-web-browser';
import { Platform } from 'react-native';

const oauthUrl = 'https://nid.naver.com/oauth2.0';
// 네이버 개발자센터에 등록한 iOS scheme과 SDK의 브라우저 콜백 경로.
const redirectUrl = 'bakkunaverlogin://authorize';
const sdkVersion = 'ios-4.2.3';
let signingIn = false;
let accessToken: string | undefined;

function requestToken<T>(params: Record<string, string>) {
  return axios.post<T>(`${oauthUrl}/token`, new URLSearchParams(params).toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 10_000,
  });
}

export async function signInWithNaverOnIos(clientId: string, clientSecret: string) {
  if (signingIn) return null;
  signingIn = true;
  try {
    const state = uuid.v4();
    const query = new URLSearchParams({
      client_id: clientId,
      response_type: 'code',
      redirect_uri: redirectUrl,
      state,
      locale: 'ko_KR',
      oauth_os: `IOS${Platform.Version}`,
      version: sdkVersion,
      auth_type: 'reauthenticate',
    });
    const result = await openAuthSessionAsync(`${oauthUrl}/authorize?${query}`, redirectUrl, {
      preferEphemeralSession: true,
    });
    if (result.type !== 'success') return null;

    const callback = new URL(result.url);
    if (
      callback.protocol !== 'bakkunaverlogin:' ||
      callback.hostname !== 'authorize' ||
      callback.searchParams.get('state') !== state
    ) {
      throw new Error('네이버 로그인 요청을 확인할 수 없어요. 다시 시도해 주세요.');
    }
    const error = callback.searchParams.get('error');
    if (error === 'access_denied') return null;

    const code = callback.searchParams.get('code');
    if (error || !code) throw new Error('네이버 인증에 실패했어요. 다시 시도해 주세요.');

    const { data } = await requestToken<{ access_token?: string }>({
      grant_type: 'authorization_code',
      client_id: clientId,
      client_secret: clientSecret,
      code,
      state,
      version: sdkVersion,
    });
    if (!data.access_token) throw new Error('네이버 로그인 정보를 받지 못했어요.');
    accessToken = data.access_token;
    return accessToken;
  } finally {
    signingIn = false;
  }
}

export async function disconnectNaverOnIos() {
  const clientId = process.env.EXPO_PUBLIC_NAVER_CLIENT_ID;
  const clientSecret = process.env.EXPO_PUBLIC_NAVER_CLIENT_SECRET;
  const token = accessToken;
  if (!clientId || !clientSecret || !token) return;

  const { data } = await requestToken<{ result?: string }>({
    grant_type: 'delete',
    client_id: clientId,
    client_secret: clientSecret,
    access_token: token,
    service_provider: 'NAVER',
    version: sdkVersion,
  });
  if (data.result !== 'success') throw new Error('네이버 연동을 해제하지 못했어요.');
  if (accessToken === token) accessToken = undefined;
}
