import { useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapCanvas, { type MapPoint } from './MapCanvas';

// 위치 권한을 요청하지 않으므로 서울 시청을 기준으로 지도를 연다
const DEFAULT_POINT: MapPoint = { latitude: 37.5665, longitude: 126.978 };

export default function ExchangeMap() {
  const insets = useSafeAreaInsets();
  const [point, setPoint] = useState<MapPoint>(DEFAULT_POINT);
  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      <Text className="px-5 py-4 font-sans text-[20px] text-[#2E2E33]">교환 지도</Text>
      <MapCanvas point={point} onSelect={setPoint} />
    </View>
  );
}
