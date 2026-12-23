import { getMyInfo, type MannerTier } from '@/features/mypage/api/mypageApi';
import { mypageKeys } from '@/features/mypage/api/queryKeys';
import { useAuthStore } from '@/shared/api/useAuthStore';
import { Badge, Icon, TextDivider } from '@/shared/components';
import { useQuery } from '@tanstack/react-query';
import { UserIcon } from 'phosphor-react-native/src/icons/User';
import { Pressable, Text, View } from 'react-native';

import type { PostDetailResponse } from '../api/postDetail';
import { getMemberProfile } from '../api/memberProfile';
import { formatExchangeTimeLeft } from '../utils/exchangeExpiry';
import MapCanvas from './MapCanvas';
import MapPreviewButton from './MapPreviewButton';

type Props = {
  post: PostDetailResponse;
  category: string;
  age: string | null;
  exchangeTimeLeft?: number;
  expiringSoon: boolean;
  onMapPress: () => void;
  onAuthorPress: () => void;
};

const fieldText = 'font-sans text-label-md';
const metadataText = 'font-sans text-body-xs font-normal text-object-alternative';
const authorTierBadges = {
  PRO_COLLECTOR: { label: '프로 컬렉터', hierarchy: 'accent' },
  GOODS_HUNTER: { label: '굿즈 헌터', theme: 'blue' },
  TRAINEE: { label: '교환 연습생', hierarchy: 'tertiary' },
} as const satisfies Record<
  MannerTier,
  { label: string } & Pick<React.ComponentProps<typeof Badge>, 'hierarchy' | 'theme'>
>;

export function PostAuthorRow({
  userId,
  isMine = false,
  nickname,
  completedCount,
  onPress,
}: {
  userId: number;
  isMine?: boolean;
  nickname: string;
  completedCount: number;
  onPress: () => void;
}) {
  const sessionId = useAuthStore((state) => state.sessionId);
  const authorId = String(userId);
  const author = useQuery({
    queryKey: isMine ? [...mypageKeys.me, sessionId] : ['member-profile', authorId, sessionId],
    queryFn: async ({ signal }) => {
      const profile = isMine ? await getMyInfo() : await getMemberProfile(authorId, signal);
      return profile;
    },
    retry: false,
  });
  const mannerTier = author.data?.mannerTier;
  const tier = mannerTier ? authorTierBadges[mannerTier] : undefined;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${nickname} 프로필 보기`}
      className="min-h-[92px] flex-row items-center gap-3 px-4 py-6"
      onPress={onPress}
    >
      <View className="size-11 items-center justify-center rounded-full border border-stroke-alpha-subtlest bg-stroke-alpha-subtle">
        <Icon icon={UserIcon} size="xl" weight="fill" color="#FFFFFF" />
      </View>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text
          numberOfLines={1}
          className="font-sans text-label-lg font-bold text-object-bold"
          style={{ includeFontPadding: false }}
        >
          {nickname}
        </Text>
        <Text className={metadataText} style={{ includeFontPadding: false }}>
          교환완료 {completedCount}회
        </Text>
      </View>
      {tier && <PostAuthorTierBadge tier={tier} />}
    </Pressable>
  );
}

function PostAuthorTierBadge({ tier }: { tier: (typeof authorTierBadges)[MannerTier] }) {
  const { label, ...appearance } = tier;
  return (
    <View className="shrink-0 self-center">
      <Badge {...appearance} variant="alpha" size="lg">
        {label}
      </Badge>
    </View>
  );
}

export function PostDetailCounts({
  requestCount,
  viewCount = 0,
  className = '',
}: {
  requestCount: number;
  viewCount?: number | null;
  className?: string;
}) {
  const countText = 'font-sans text-label-sm font-normal text-object-alternative';

  return (
    <View className={`flex-row items-center gap-1.5 ${className}`}>
      <Text className={countText} style={{ includeFontPadding: false }}>
        요청 {requestCount}
      </Text>
      <TextDivider />
      <Text className={countText} style={{ includeFontPadding: false }}>
        조회 {viewCount ?? 0}
      </Text>
    </View>
  );
}

export function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row gap-4">
      <Text
        className={`w-[52px] ${fieldText} font-normal text-object-alternative`}
        style={{ includeFontPadding: false }}
      >
        {label}
      </Text>
      <Text
        className={`flex-1 ${fieldText} font-medium text-object-bold`}
        style={{ includeFontPadding: false }}
      >
        {value}
      </Text>
    </View>
  );
}

export default function OtherPostDetails({
  post,
  category,
  age,
  exchangeTimeLeft,
  expiringSoon,
  onMapPress,
  onAuthorPress,
}: Props) {
  const { place } = post;

  return (
    <>
      <View className="gap-1 px-4 py-4">
        {exchangeTimeLeft !== undefined && (
          <View className="mb-2 flex-row items-center gap-1.5">
            <Badge hierarchy="accent" variant="alpha" size="lg">
              지금교환
            </Badge>
            {expiringSoon && (
              <Badge theme="red" size="lg">
                곧 만료
              </Badge>
            )}
          </View>
        )}
        <Text
          accessibilityRole="header"
          className="font-sans text-title-2 font-bold text-object-boldest"
          style={{ includeFontPadding: false }}
        >
          {post.title}
        </Text>
        <View className="flex-row flex-wrap items-center gap-1.5">
          <Text className={metadataText}>
            {place.regionName.trim().split(/\s+/).slice(-2).join(' ')}
          </Text>
          {age && (
            <>
              <TextDivider />
              <Text className={metadataText}>{age}</Text>
            </>
          )}
        </View>
        {exchangeTimeLeft !== undefined && (
          <View className="mt-3 min-h-12 flex-row items-center gap-2 rounded-xl border border-[#EAEBF0] px-4 py-2">
            <Text className={`flex-1 ${fieldText} font-semibold text-object-alternative`}>
              지금 교환 시간
            </Text>
            <Text className={`${fieldText} text-right font-semibold text-stroke-alpha-bold`}>
              {`${formatExchangeTimeLeft(exchangeTimeLeft)} 남음`}
            </Text>
          </View>
        )}
      </View>
      <View className="mx-4 h-px bg-[#00264E0D]" />
      <View className="gap-6 px-4 py-6">
        <View className="gap-3">
          <DetailField label="교환 희망" value={post.wantedItem ?? '상관없음'} />
          <DetailField label="카테고리" value={category} />
          <DetailField label="상품상태" value={post.opened ? '개봉' : '미개봉'} />
        </View>
        {!!post.description && (
          <Text className="font-sans text-body-md font-normal text-object-bold">
            {post.description}
          </Text>
        )}
        {!!post.tags?.length && (
          <View className="flex-row flex-wrap gap-2">
            {post.tags.map((tag) => (
              <View key={tag} className="min-h-5 justify-center rounded bg-[#F2F4F6] px-1.5">
                <Text className="font-sans text-[11px] leading-4 text-[#555866]">{tag}</Text>
              </View>
            ))}
          </View>
        )}
        <PostDetailCounts requestCount={post.requestCount} viewCount={post.viewCount} />
      </View>
      <View className="h-2.5 bg-[#F2F4F6]" />
      <View className="gap-3 px-4 py-6">
        <Text
          accessibilityRole="header"
          className={`${fieldText} font-semibold text-object-boldest`}
        >
          교환 장소
        </Text>
        <View className="h-[120px] overflow-hidden rounded-xl border border-[#00264E0D] bg-[#F2F4F6]">
          <MapCanvas point={{ latitude: place.lat, longitude: place.lng }} preview />
          <MapPreviewButton onPress={onMapPress} />
        </View>
        <View className="gap-3">
          <DetailField label="위치" value={place.name} />
          {!!place.memo && <DetailField label="상세 주소" value={place.memo} />}
        </View>
      </View>
      <View className="h-2.5 bg-[#F2F4F6]" />
      <PostAuthorRow
        userId={post.author.userId}
        nickname={post.author.nickname}
        completedCount={post.author.completedCount}
        onPress={onAuthorPress}
      />
    </>
  );
}
