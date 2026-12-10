import { apiData } from '@/shared/api/client';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

type HubCoordinate = { lat: number; lng: number };
export type HomeHub = {
  code: string;
  name: string;
  center: HubCoordinate;
  polygon: HubCoordinate[];
};

export async function getHomeHubs(signal: AbortSignal) {
  const data = await apiData<{ hubs: HomeHub[] }>({ url: '/v1/hubs', signal });
  if (!Array.isArray(data?.hubs)) throw new Error('거점 목록을 확인할 수 없어요.');
  return data.hubs;
}

const storageKey = 'home-region';

export function readHomeRegion() {
  try {
    const file = Platform.OS === 'web' ? undefined : new File(Paths.document, storageKey);
    const saved = file
      ? file.exists && file.textSync().trim()
      : globalThis.localStorage?.getItem(storageKey);
    if (saved) return saved;
  } catch {
    // Use the default region when the device storage is unavailable.
  }
  return '전체';
}

export function saveHomeRegion(region: string) {
  try {
    if (Platform.OS === 'web') {
      globalThis.localStorage?.setItem(storageKey, region);
      return;
    }
    const file = new File(Paths.document, storageKey);
    if (!file.exists) file.create();
    file.writeSync(region);
  } catch (error) {
    if (__DEV__) console.warn('[home-region] could not save selection', error);
  }
}
