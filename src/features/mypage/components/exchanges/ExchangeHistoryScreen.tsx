import { useInfiniteQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ArrowsLeftRightIcon } from 'phosphor-react-native/src/icons/ArrowsLeftRight';
import { DotsThreeVerticalIcon } from 'phosphor-react-native/src/icons/DotsThreeVertical';
import { SirenIcon } from 'phosphor-react-native/src/icons/Siren';
import { UserIcon } from 'phosphor-react-native/src/icons/User';
import { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { semantic } from '@/design-tokens';
import { timeAgo } from '@/features/home/utils/timeAgo';
import { useAuthStore } from '@/shared/api/useAuthStore';
import {
  Badge,
  BottomSheet,
  Button,
  Chip,
  Divider,
  EmptyState,
  Icon,
  IconButton,
  type IconComponent,
  Loading,
  Thumbnail,
  TopNavigation,
} from '@/shared/components';
import { useNow } from '@/shared/hooks/useNow';

import {
  type ExchangeHistoryFilter,
  type ExchangeHistoryItemResponse,
  getExchangeHistory,
} from '../../api/mypageApi';
import { mypageKeys } from '../../api/queryKeys';
import { useToastMessage } from '../../hooks/useToastMessage';
import { SheetAction } from '../common/SheetAction';
import { ToastOverlay } from '../common/ToastOverlay';

// G2-1 교환 내역 (3964:105289) · ⋮ 바텀시트 (3461:83097) · 0건 (3461:83394)
// G-04-1 교환 내역 API: 최신순 20개씩, 필터는 서버에서 건다. 줄을 누르면 그 채팅방으로 간다.

const FILTERS: { value: ExchangeHistoryFilter; label: string }[] = [
  { value: 'ALL', label: '전체' },
  { value: 'COMPLETED', label: '교환 완료' },
  { value: 'NOT_MET_OR_CANCELED', label: '교환 안 됨' },
];

/** 내 제품: 하치와레 키링 (외 2건) */
function myItemLabel(names: string[]) {
  if (names.length === 0) return '';
  return names.length === 1 ? names[0] : `${names[0]} (외 ${names.length - 1}건)`;
}

/** 상대 · 교환한 제품 한 줄: 아이콘 16 · 간격 4 · label/sm */
function HistoryDetail({
  icon,
  weight,
  children,
}: {
  icon: IconComponent;
  weight?: 'fill';
  children: string;
}) {
  return (
    <View className="flex-row items-center gap-1">
      <Icon icon={icon} size="md" weight={weight} color={semantic.object.assistive} />
      <Text
        numberOfLines={1}
        className="shrink font-sans text-label-sm font-medium text-object-assistive"
      >
        {children}
      </Text>
    </View>
  );
}

/** 내역 한 줄 (3964:105289): 사진 128 · 내 제품 · 시간 · 배지 · 교환 상대 · 상대 제품 */
function HistoryRow({
  item,
  now,
  onPress,
  onMore,
}: {
  item: ExchangeHistoryItemResponse;
  now: number;
  onPress: () => void;
  onMore: () => void;
}) {
  const completed = item.result === 'COMPLETED';
  const myItem = myItemLabel(item.myItemNames);
  return (
    <View className="gap-4">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${myItem}, ${item.counterpartItemName}, ${item.counterpartNickname}, ${completed ? '교환 완료' : '교환 못 함'}`}
        onPress={onPress}
        className="flex-row items-start gap-3"
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      >
        {/* TODO: 교환 내역 API 가 사진과 위치를 주면 넣는다 */}
        <Thumbnail size={128} cornerStyle="curved" variant="outlined" />
        <View className="flex-1 gap-3">
          <View className="gap-2">
            <View className="gap-0.5">
              <Text
                numberOfLines={1}
                className="pr-7 font-sans text-label-lg font-medium text-object-bolder"
              >
                {myItem}
              </Text>
              <Text className="font-sans text-label-sm font-normal text-object-alternative">
                {timeAgo(item.completedAt, now)}
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              {completed ? (
                <Badge hierarchy="primary" size="md">
                  교환 완료
                </Badge>
              ) : (
                <Badge hierarchy="tertiary" variant="alpha" size="md">
                  교환 못 함
                </Badge>
              )}
              {/* 화면에는 없지만 주석(G-04-1)에 자동 완료 건은 '자동' 표시 */}
              {item.autoCompleted ? (
                <Badge hierarchy="secondary" variant="alpha" size="md">
                  자동
                </Badge>
              ) : null}
            </View>
          </View>
          <View className="gap-1.5">
            <HistoryDetail icon={UserIcon} weight="fill">
              {item.counterpartNickname}
            </HistoryDetail>
            <HistoryDetail icon={ArrowsLeftRightIcon}>{item.counterpartItemName}</HistoryDetail>
          </View>
        </View>
      </Pressable>
      {/* 신고하기는 교환 완료 건에만 있다 (주석 G-04-1) */}
      {completed ? (
        <IconButton
          icon={DotsThreeVerticalIcon}
          accessibilityLabel={`${myItem} 더보기`}
          hierarchy="tertiary"
          size="lg"
          onPress={onMore}
          className="absolute right-0 top-px"
        />
      ) : null}
      <Divider />
    </View>
  );
}

export function ExchangeHistoryScreen({ reportCompleted }: { reportCompleted?: string }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useToastMessage();
  const [shownReport, setShownReport] = useState<string>();
  if (reportCompleted && reportCompleted !== shownReport) {
    setShownReport(reportCompleted);
    setToast('신고를 완료했어요.');
  }
  const [filter, setFilter] = useState<ExchangeHistoryFilter>('ALL');
  const [menuItem, setMenuItem] = useState<ExchangeHistoryItemResponse | null>(null);
  const sessionId = useAuthStore((state) => state.sessionId);
  const signedIn = useAuthStore((state) => !!state.accessToken);

  const history = useInfiniteQuery({
    queryKey: [...mypageKeys.exchangeHistoryList(filter), sessionId],
    queryFn: ({ pageParam }) => getExchangeHistory(filter, pageParam),
    initialPageParam: undefined as string | undefined,
    // 같은 커서가 다시 오면 끝없이 읽지 않게 멈춘다
    getNextPageParam: (page, _pages, _cursor, cursors) =>
      page?.hasNext && page.nextCursor && !cursors.includes(page.nextCursor)
        ? page.nextCursor
        : undefined,
    enabled: signedIn,
  });
  const items = history.data?.pages.flatMap((page) => page?.items ?? []) ?? [];
  const now = useNow();
  const closeMenu = () => setMenuItem(null);

  const openChat = (item: ExchangeHistoryItemResponse) => {
    if (item.chatRoomAvailable && item.chatRoomId) {
      router.push({ pathname: '/chat/[id]', params: { id: String(item.chatRoomId) } });
    } else {
      setToast('나간 채팅방이라 들어갈 수 없어요');
    }
  };

  let body;
  if (history.isPending && signedIn) {
    body = <Loading accessibilityLabel="교환 내역 불러오는 중" />;
  } else if (history.isError && items.length === 0) {
    body = (
      <EmptyState
        title="교환 내역을 불러오지 못했어요."
        action={{ label: '다시 시도', onPress: () => void history.refetch() }}
      />
    );
  } else if (items.length === 0) {
    body = (
      <EmptyState
        title="아직 교환 내역이 없어요"
        description="교환글 목록을 보고 마음에 드는 굿즈를 찾아보세요"
      />
    );
  }

  return (
    <View className="flex-1 bg-surface-standard">
      <TopNavigation type="screen" title="교환 내역" onBack={() => router.back()} />

      <View accessibilityRole="tablist" className="flex-row gap-3 px-4">
        {FILTERS.map(({ value, label }) => {
          const selected = filter === value;
          return (
            <Chip
              key={value}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              hierarchy={selected ? 'primary' : 'secondary'}
              size="md"
              onPress={() => setFilter(value)}
            >
              {label}
            </Chip>
          );
        })}
      </View>

      {body ? (
        // 화면 전체의 가운데
        <View className="flex-1 justify-center" style={{ paddingBottom: insets.top + 92 }}>
          {body}
        </View>
      ) : (
        <FlatList
          key={filter}
          data={items}
          keyExtractor={(item) => String(item.exchangeId)}
          renderItem={({ item }) => (
            <HistoryRow
              item={item}
              now={now}
              onPress={() => openChat(item)}
              onMore={() => setMenuItem(item)}
            />
          )}
          contentContainerClassName="gap-5 px-4 pb-6 pt-7"
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (history.hasNextPage && !history.isFetching) void history.fetchNextPage();
          }}
          ListFooterComponent={
            history.isFetchingNextPage ? <Loading inline className="py-2" /> : undefined
          }
        />
      )}

      <BottomSheet visible={!!menuItem} onRequestClose={closeMenu}>
        <SheetAction
          icon={SirenIcon}
          label="신고하기"
          destructive
          onPress={() => {
            const memberId = menuItem?.counterpartMemberId;
            closeMenu();
            if (!memberId) return;
            router.push({
              pathname: '/me/exchange-report',
              params: { memberId: String(memberId) },
            });
          }}
        />
        <View className="pb-2 pt-3">
          <Button hierarchy="secondary" size="lg" onPress={closeMenu} className="self-stretch">
            닫기
          </Button>
        </View>
      </BottomSheet>
      <ToastOverlay message={toast} />
    </View>
  );
}
