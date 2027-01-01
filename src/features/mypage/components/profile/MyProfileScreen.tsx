import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { CaretRightIcon } from 'phosphor-react-native/src/icons/CaretRight';
import { NotePencilIcon } from 'phosphor-react-native/src/icons/NotePencil';
import { ScrollView, Text, View } from 'react-native';

import { Button, Divider, EmptyState, MenuRow, TopNavigation } from '@/shared/components';

import { getMyInfo, type MyInfoResponse } from '../../api/mypageApi';
import { mypageKeys } from '../../api/queryKeys';
import { useNoShows } from '../../hooks/useNoShows';
import { DEFAULT_MANNER_TIER } from '../../utils/mannerTier';
import { MannerCard } from './MannerCard';

// G1-1 내 프로필 (3417:49376) · 초기 상태 (3863:53340)
// MB-2 닉네임 · 교환 완료 횟수 · 등급과 점수 · 이용 상태. 노쇼 기록은 G1-2 화면으로 간다

function formatDate(iso: string) {
  const date = new Date(iso);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

/** 정상 · 정상 · 경고 n회 · 경고 n회 · 7일 이용 제한 중 (M월 D일까지). 서버 구현 전에는 경고 · 제한이 null */
function usageStatus(info?: MyInfoResponse) {
  if (!info) return ' ';
  const { warningCount, restrictedUntil } = info;
  if (restrictedUntil) {
    return `경고 ${warningCount ?? 0}회 · 7일 이용 제한 중 (${formatDate(restrictedUntil)}까지)`;
  }
  return warningCount === null ? '정상' : `정상 · 경고 ${warningCount}회`;
}

export function MyProfileScreen() {
  const me = useQuery({ queryKey: mypageKeys.me, queryFn: getMyInfo });
  const { confirmedCount } = useNoShows({ countOnly: true });
  const info = me.data;

  if (me.isError && !info) {
    return (
      <View className="flex-1 bg-surface-standard">
        <TopNavigation type="screen" title="내 프로필" onBack={() => router.back()} />
        <View className="flex-1 justify-center">
          <EmptyState
            title="프로필을 불러오지 못했어요."
            action={{ label: '다시 시도', onPress: () => void me.refetch() }}
          />
        </View>
      </View>
    );
  }

  // 교환 0회(초기 상태 3863:53340)도 '교환완료 0회'
  const summary = info ? `교환완료 ${info.completedCount}회` : ' ';

  return (
    <View className="flex-1 bg-surface-standard">
      <TopNavigation type="screen" title="내 프로필" onBack={() => router.back()} />
      <ScrollView contentContainerClassName="pb-6 pt-6">
        <View className="gap-6 px-4">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Text
                numberOfLines={1}
                className="font-sans text-title-2 font-semibold text-object-boldest"
              >
                {info?.nickname ?? ' '}
              </Text>
              <Text className="font-sans text-body-lg font-normal text-object-alternative">
                {summary}
              </Text>
            </View>
            <Button
              hierarchy="secondary"
              size="xs"
              leadingIcon={NotePencilIcon}
              onPress={() => router.push('/me/nickname')}
              className="self-center"
            >
              수정하기
            </Button>
          </View>
          {/* 교환 0회면 서버가 등급 · 점수를 주지 않는다. 그래도 교환연습생 · 0점으로 보여준다 */}
          <MannerCard
            tier={info ? (info.mannerTier ?? DEFAULT_MANNER_TIER) : undefined}
            score={info ? (info.mannerScore ?? 0) : undefined}
            completedCount={info?.completedCount}
            noShowCount={confirmedCount}
          />
          <Divider />
        </View>

        {/* 이용 상태 · 노쇼 기록: 한 줄 44 */}
        <View className="mt-[17px]">
          {/* 이용 제한 중이면 문구가 길어서 줄을 바꾼다 */}
          <View className="min-h-11 flex-row items-center justify-between gap-6 px-4 py-2.5">
            <Text className="font-sans text-label-lg font-normal text-object-bolder">
              이용 상태
            </Text>
            <Text className="shrink text-right font-sans text-label-lg font-normal text-object-bolder">
              {usageStatus(info)}
            </Text>
          </View>
          <MenuRow
            label="노쇼 기록"
            trailingIcon={CaretRightIcon}
            onPress={() => router.push('/me/no-shows')}
          />
        </View>
      </ScrollView>
    </View>
  );
}
