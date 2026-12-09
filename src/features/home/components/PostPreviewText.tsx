import { useFonts } from 'expo-font';
import { Text, View } from 'react-native';

const previewFonts = {
  'Pretendard-Bold': require('@/assets/fonts/Pretendard-Bold.otf'),
};

export default function PostPreviewText({
  title,
  opened,
  description,
}: {
  title: string;
  opened: boolean | null;
  description: string | null;
}) {
  const [boldLoaded] = useFonts(previewFonts);

  return (
    <>
      <View className="gap-1.5 px-4 py-5">
        {opened !== null && (
          <View className="min-h-[22px] justify-center self-start rounded bg-[#00264E0D] px-1.5">
            <Text className="font-sans text-[12px] leading-[18px] tracking-[-0.12px] text-[#00051E8D]">
              {opened ? '개봉' : '미개봉'}
            </Text>
          </View>
        )}
        <Text
          accessibilityRole="header"
          className="font-sans text-title-2 text-object-boldest"
          style={{
            includeFontPadding: false,
            fontFamily: boldLoaded ? 'Pretendard-Bold' : 'Pretendard',
            fontWeight: boldLoaded ? 'normal' : '700',
          }}
        >
          {title}
        </Text>
      </View>
      <View className="h-px bg-fill-subtlest" />
      {!!description && (
        <Text
          className="px-4 py-5 font-sans text-body-md font-normal text-object-bold"
          style={{ includeFontPadding: false }}
        >
          {description}
        </Text>
      )}
    </>
  );
}
