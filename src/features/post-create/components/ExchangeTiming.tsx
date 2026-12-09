import { Button, SelectionCard, TopNavigation } from '@/shared/components';
import { XIcon } from 'phosphor-react-native/src/icons/X';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ExchangeProgress from './ExchangeProgress';

type ExchangeTimingProps = {
  step: 1 | 2;
  onsite: boolean;
  onSelect: (onsite: boolean) => void;
  onBack: () => void;
  onQuit: () => void;
  onNext: () => void;
  minutes: number;
  onDurationSelect: (minutes: number) => void;
};

const exchangeModes = [
  { value: true, title: '지금 교환', description: '지금 주변의 교환할 사람을 찾아요' },
  { value: false, title: '일반 교환', description: '장소 · 날짜를 정해 만나서 교환해요' },
] as const;

export default function ExchangeTiming({
  step,
  onsite,
  onSelect,
  onBack,
  onQuit,
  onNext,
  minutes,
  onDurationSelect,
}: ExchangeTimingProps) {
  const insets = useSafeAreaInsets();
  if (step === 1) {
    return (
      <View
        className="flex-1 bg-white"
        style={{
          paddingTop: Math.max(44, insets.top),
          paddingLeft: insets.left,
          paddingRight: insets.right,
        }}
      >
        <View className="h-14 justify-center px-1.5">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="교환글 작성 닫기"
            onPress={onBack}
            style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            <XIcon size={24} color="#232531" weight="bold" />
          </Pressable>
        </View>
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 32, paddingBottom: 24 }}
        >
          <Text
            accessibilityRole="header"
            className="font-sans text-title-4 font-bold text-object-bold"
            style={{ includeFontPadding: false }}
          >
            언제 교환할까요?
          </Text>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="교환 방식"
            style={{ marginTop: 40, gap: 8 }}
          >
            {exchangeModes.map(({ value, title, description }) => (
              <SelectionCard
                key={title}
                title={title}
                description={description}
                selected={onsite === value}
                onPress={() => onSelect(value)}
              />
            ))}
          </View>
        </ScrollView>
        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 10,
            paddingBottom: 10 + Math.max(34, insets.bottom),
          }}
        >
          <Pressable
            accessibilityRole="button"
            onPress={onNext}
            style={{
              minHeight: 52,
              borderRadius: 12,
              backgroundColor: '#000212D1',
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 16,
              paddingVertical: 8,
            }}
          >
            <Text className="text-center font-sans text-[18px] leading-6 tracking-[-0.18px] text-white">
              {onsite ? '지금 교환할 분 구하기' : '일반 교환할 분 구하기'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const options = [15, 30, 60, 120, 180].map((value) => ({
    key: String(value),
    title: value < 60 ? `${value}분` : `${value / 60}시간`,
    selected: minutes === value,
    onPress: () => onDurationSelect(value),
  }));
  const hasSelection = options.some((option) => option.selected);

  return (
    <View
      className="flex-1 bg-white"
      style={{ paddingLeft: insets.left, paddingRight: insets.right }}
    >
      <TopNavigation
        type="screen"
        title="지금 교환"
        onBack={onBack}
        trailingLabel="그만두기"
        onTrailingPress={onQuit}
      />
      <ScrollView contentContainerClassName="px-4 pb-8" className="flex-1">
        <ExchangeProgress current={1} total={4} className="mt-6" />
        <Text
          accessibilityRole="header"
          className="mb-[38px] mt-[30px] font-sans text-title-4 font-bold text-object-bold"
          style={{ includeFontPadding: false }}
        >
          언제까지 교환할 수 있나요?
        </Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="교환 가능 시간" className="gap-2">
          {options.map((option) => (
            <SelectionCard
              key={option.key}
              title={option.title}
              selected={option.selected}
              showRadio={false}
              onPress={option.onPress}
            />
          ))}
        </View>
      </ScrollView>
      <View className="bg-white px-4 pt-3" style={{ paddingBottom: 8 + insets.bottom }}>
        <Button
          hierarchy="primary"
          size="lg"
          disabled={!hasSelection}
          onPress={onNext}
          className={`!h-[52px] self-stretch !rounded-xl ${hasSelection ? '!bg-[#364153]' : ''}`}
        >
          다음
        </Button>
      </View>
    </View>
  );
}
