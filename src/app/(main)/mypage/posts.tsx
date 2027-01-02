import { useLocalSearchParams } from 'expo-router';

import { MyPostsScreen } from '@/features/mypage';

export default function MyPostsRoute() {
  const { status } = useLocalSearchParams<{ status?: string }>();
  return <MyPostsScreen initialStatus={status} />;
}
