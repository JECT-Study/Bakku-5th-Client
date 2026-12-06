import { Icon } from '@/shared/components';
import { ArrowsOutSimpleIcon } from 'phosphor-react-native/src/icons/ArrowsOutSimple';
import { Pressable, Text, View } from 'react-native';

export default function MapPreviewButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="교환 장소 지도 보기"
      onPress={onPress}
      className="absolute inset-0 items-end justify-end p-2"
    >
      <View className="min-h-[22px] min-w-[72px] flex-row items-center justify-center gap-1 rounded-md bg-white px-1">
        <Icon icon={ArrowsOutSimpleIcon} size="xs" color="#000419AA" />
        <Text
          className="font-sans text-[12px] leading-[18px] tracking-[-0.12px] text-[#464855]"
          style={{ includeFontPadding: false }}
        >
          지도 보기
        </Text>
      </View>
    </Pressable>
  );
}
