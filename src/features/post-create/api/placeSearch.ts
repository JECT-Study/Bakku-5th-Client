import { isAxiosError } from 'axios';

import { apiData } from '@/shared/api/client';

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

type PlaceResponse = {
  name: string;
  address: string | null;
  roadAddress: string | null;
  category: string | null;
  lat: number;
  lng: number;
};

export const PLACE_SEARCH_MIN_LENGTH = 2;
export const PLACE_SEARCH_MAX_LENGTH = 30;

export class PlaceSearchConnectionError extends Error {}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<PlaceResult[]> {
  const text = query.trim();
  if (text.length < PLACE_SEARCH_MIN_LENGTH || text.length > PLACE_SEARCH_MAX_LENGTH) return [];

  const { places } = await apiData<{ places: PlaceResponse[] }>({
    method: 'GET',
    url: '/v1/places/search',
    params: { query: text },
    signal,
  }).catch((error: unknown) => {
    if (isAxiosError(error) && error.code === 'ERR_NETWORK') {
      throw new PlaceSearchConnectionError('장소 검색 서버에 연결할 수 없어요.', { cause: error });
    }
    throw error;
  });

  return places.map(({ name, address, roadAddress, category, lat, lng }, index) => ({
    id: `${lat},${lng}:${index}`,
    name,
    address: roadAddress || address || name,
    regionName: getExchangeRegion(address || roadAddress || ''),
    category: category?.split('>').filter(Boolean).join(' · ') || '주소',
    latitude: lat,
    longitude: lng,
  }));
}
