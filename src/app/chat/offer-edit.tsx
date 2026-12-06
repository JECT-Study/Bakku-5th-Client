import { Stack, useLocalSearchParams } from 'expo-router';

import { ChatOfferEditScreen } from '@/features/appointment/chat/components/ChatOfferEditScreen';

export default function ChatOfferEditRoute() {
  const { exchangeId, itemId } = useLocalSearchParams<{ exchangeId?: string; itemId?: string }>();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ChatOfferEditScreen exchangeId={Number(exchangeId)} itemId={Number(itemId)} />
    </>
  );
}
