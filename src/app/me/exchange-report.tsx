import { Stack, useLocalSearchParams } from 'expo-router';

import { ExchangeReportScreen } from '@/features/mypage';

// 교환 내역 ⋮ → 신고하기: 이유 고르기
export default function ExchangeReportRoute() {
  const { memberId } = useLocalSearchParams<{ memberId: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ExchangeReportScreen memberId={memberId} />
    </>
  );
}
