import { Pressable, Text, View } from 'react-native';

import { RadioMark } from './Radio';

type SelectionCardProps = {
  title: string;
  description?: string;
  selected: boolean;
  showRadio?: boolean;
  onPress: () => void;
};

export function SelectionCard({
  title,
  description,
  selected,
  showRadio = true,
  onPress,
}: SelectionCardProps) {
  const border = selected ? 'border-stroke-alpha-bold' : 'border-stroke-alpha-subtle';

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={description ? `${title}. ${description}` : title}
      onPress={onPress}
      className={`flex-row items-center gap-3 rounded-8 px-4 py-3 ${border}`}
      style={{ minHeight: description ? 76 : 54, borderWidth: selected ? 2 : 1 }}
    >
      <View className="flex-1 gap-0.5">
        <Text
          className="font-sans text-label-lg font-semibold text-object-bolder"
          style={{ includeFontPadding: false }}
        >
          {title}
        </Text>
        {description ? (
          <Text
            className="font-sans text-label-md font-normal text-object-alternative"
            style={{ includeFontPadding: false }}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {showRadio ? <RadioMark checked={selected} /> : null}
    </Pressable>
  );
}
