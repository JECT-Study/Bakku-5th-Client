import { Stack } from 'expo-router';

import { NoShowRecordsScreen } from '@/features/mypage';

export default function NoShowRecordsRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <NoShowRecordsScreen />
    </>
  );
}
