import { Stack, useLocalSearchParams } from 'expo-router';

import { ExchangeHistoryScreen } from '@/features/mypage';

// 탭바가 없는 마이페이지 화면 (Figma 추가 프레임에 탭바 없음)
export default function ExchangeHistoryRoute() {
  // 신고를 마치고 돌아오면 토스트를 띄운다
  const { reportCompleted } = useLocalSearchParams<{ reportCompleted?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ExchangeHistoryScreen reportCompleted={reportCompleted} />
    </>
  );
}
