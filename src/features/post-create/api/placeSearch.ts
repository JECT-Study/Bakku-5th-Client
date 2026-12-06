import Constants from 'expo-constants';
import { geocodeAsync, reverseGeocodeAsync } from 'expo-location';
import { Platform } from 'react-native';

import { getExchangeRegion } from '../utils/exchangeRegion';

export type PlaceResult = {
  id: string;
  name: string;
  address: string;
  regionName?: string;
  category: string;
  latitude: number;
  longitude: number;
};

export class PlaceSearchConnectionError extends Error {}

export const usesDevicePlaceSearch =
  Platform.OS === 'ios' && !__DEV__ && !Constants.expoConfig?.extra?.router?.origin;

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<PlaceResult[]> {
  const text = query.trim();
  if (usesDevicePlaceSearch) {
    const [point] = await geocodeAsync(text);
    if (!point || signal?.aborted) return [];

    const { latitude, longitude } = point;
    const [place] = await reverseGeocodeAsync({ latitude, longitude });
    if (signal?.aborted) return [];

    const region = [...new Set([place?.region, place?.city, place?.subregion, place?.district])]
      .filter(Boolean)
      .join(' ');
    const address = [region, place?.street, place?.streetNumber].filter(Boolean).join(' ');
    return [
      {
        id: `${latitude},${longitude}`,
        name: place?.name || text,
        address: address || text,
        regionName: getExchangeRegion(region) || getExchangeRegion(text),
        category: '주소',
        latitude,
        longitude,
      },
    ];
  }

  const response = await fetch(`/api/places?query=${encodeURIComponent(text)}`, {
    signal,
  }).catch((cause: unknown) => {
    if (signal?.aborted) throw cause;
    throw new PlaceSearchConnectionError('장소 검색 서버에 연결할 수 없어요.', { cause });
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || '장소 검색에 실패했어요.');
  return body.places;
}
