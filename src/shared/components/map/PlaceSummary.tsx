import { Text, View } from 'react-native';

type PlaceSummaryProps = {
  name: string;
  address?: string | null;
  className?: string;
};

export function PlaceSummary({ name, address, className = '' }: PlaceSummaryProps) {
  return (
    <View className={`gap-1 px-4 py-3.5 ${className}`}>
      <Text
        accessibilityRole="header"
        className="font-sans text-title-2 font-semibold text-object-bold"
        style={{ includeFontPadding: false }}
      >
        {name}
      </Text>
      {!!address && (
        <Text
          className="font-sans text-body-sm font-normal text-object-alternative"
          style={{ includeFontPadding: false }}
        >
          {address}
        </Text>
      )}
    </View>
  );
}
