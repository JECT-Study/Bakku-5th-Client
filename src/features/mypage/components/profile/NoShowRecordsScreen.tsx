import { router } from 'expo-router';
import { MapPinIcon } from 'phosphor-react-native/src/icons/MapPin';
import { UserIcon } from 'phosphor-react-native/src/icons/User';
import { ScrollView, Text, View } from 'react-native';

import { semantic } from '@/design-tokens';
import {
  Badge,
  Chip,
  EmptyState,
  Icon,
  type IconComponent,
  TopNavigation,
} from '@/shared/components';

import type { NoShowResponse } from '../../api/mypageApi';
import { useNoShows } from '../../hooks/useNoShows';

// G1-2 노쇼 기록 (3964:106319). MB-8

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 10월 30일 (목) 오후 3:00 */
function formatAppointment(iso: string) {
  const date = new Date(iso);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAYS[date.getDay()]}) ${hours < 12 ? '오전' : '오후'} ${hours % 12 || 12}:${minutes}`;
}

/** 채운 아이콘 16 + 간격 4 + label/sm */
function NoShowDetail({ icon, children }: { icon: IconComponent; children: string }) {
  return (
    <View className="flex-row items-center gap-1">
      <Icon icon={icon} size="md" weight="fill" color={semantic.object.subtler} />
      <Text
        numberOfLines={1}
        className="shrink font-sans text-label-sm font-medium text-object-assistive"
      >
        {children}
      </Text>
    </View>
  );
}

/** 노쇼 한 건: 테두리 stroke/subtler · r10 · 안쪽 16×14 (테두리 1 포함) */
function NoShowCard({ item }: { item: NoShowResponse }) {
  return (
    <View className="flex-row items-start justify-between gap-2 rounded-10 border border-stroke-subtler px-[15px] py-[13px]">
      <View className="shrink gap-1">
        <Text className="font-sans text-label-lg font-semibold text-black">
          {formatAppointment(item.scheduledAt)}
        </Text>
        <View className="gap-0.5">
          <NoShowDetail icon={UserIcon}>{item.counterpartNickname}</NoShowDetail>
          <NoShowDetail icon={MapPinIcon}>{item.placeName}</NoShowDetail>
        </View>
      </View>
      {item.status === 'CONFIRMED' ? (
        <Badge theme="red" variant="alpha">
          인정
        </Badge>
      ) : (
        <Badge hierarchy="secondary" variant="alpha">
          확인 중
        </Badge>
      )}
    </View>
  );
}

export function NoShowRecordsScreen() {
  const { noShows, confirmedCount, pendingCount, isError, refetch } = useNoShows();

  return (
    <View className="flex-1 bg-surface-standard">
      <TopNavigation type="screen" title="노쇼 기록" onBack={() => router.back()} />
      {/* 개수 칩 · 8 · 카드(간격 14) */}
      <ScrollView contentContainerClassName="gap-2 px-4 pb-6 pt-6">
        <View className="flex-row gap-2">
          <Chip disabled accessibilityRole="text" size="md">
            {`인정 ${confirmedCount ?? '-'}건`}
          </Chip>
          <Chip disabled accessibilityRole="text" size="md">
            {`확인 중 ${pendingCount ?? '-'}건`}
          </Chip>
        </View>
        {isError && !noShows ? (
          <EmptyState
            title="노쇼 기록을 불러오지 못했어요."
            action={{ label: '다시 시도', onPress: () => void refetch() }}
          />
        ) : null}
        {noShows?.length ? (
          <View className="gap-3.5">
            {noShows.map((item) => (
              <NoShowCard key={item.noShowId} item={item} />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
