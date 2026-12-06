import { Stack, useLocalSearchParams } from 'expo-router';

import { ExchangeReportDetailScreen } from '@/features/mypage';

// 교환 내역 신고: 고른 이유 확인 → 신고하기
export default function ExchangeReportDetailRoute() {
  const { memberId, reason } = useLocalSearchParams<{ memberId: string; reason?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ExchangeReportDetailScreen memberId={memberId} reason={reason} />
    </>
  );
}
