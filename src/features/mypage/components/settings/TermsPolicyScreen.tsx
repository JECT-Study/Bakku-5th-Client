import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { CaretRightIcon } from 'phosphor-react-native/src/icons/CaretRight';
import { useRef } from 'react';
import { ScrollView, View } from 'react-native';

import { getTerms, termsUrl } from '@/features/auth/api/terms';
import { MenuRow, TopNavigation } from '@/shared/components';

import { useToastMessage } from '../../hooks/useToastMessage';
import { ToastOverlay } from '../common/ToastOverlay';

// G-1-2. 설정 - 약관 및 정책 (2729:30740)
// 약관(termsType)은 TM-1 약관 목록에서 같은 termsType 의 url(최신 버전)을 앱 안 브라우저로 연다.
// 서버 주소를 쓸 수 없으면 공개 문서(노션)를 연다. 계정 삭제 안내 · 오픈소스 라이선스는 노션 문서만 있다.
// 위치기반서비스 이용약관은 없음 (위치 권한을 요청하지 않는다). 개인정보 처리방침은 굵게 (카카오 벤치마킹).

type PolicyRow =
  | { key: string; label: string; emphasized?: boolean; termsType: string }
  | { key: string; label: string; emphasized?: boolean; url: string };

const POLICY_ROWS: readonly PolicyRow[] = [
  { key: 'SERVICE', termsType: 'SERVICE', label: '서비스 이용약관' },
  {
    key: 'PRIVACY_POLICY',
    termsType: 'PRIVACY_POLICY',
    label: '개인정보 처리방침',
    emphasized: true,
  },
  { key: 'MARKETING', termsType: 'MARKETING', label: '광고성 정보 수신 동의 (선택)' },
  { key: 'GENDER', termsType: 'GENDER', label: '성별 정보 수집 · 이용 동의 (선택)' },
  {
    key: 'ACCOUNT_DELETION',
    label: '계정 삭제 안내',
    url: 'https://checker-talon-55e.notion.site/41ef389681bb80528629e047030165ee',
  },
  {
    key: 'OPEN_SOURCE',
    label: '오픈소스 라이선스',
    url: 'https://checker-talon-55e.notion.site/42ef389681bb80d8aaf2e7b9b89f9239',
  },
];

export function TermsPolicyScreen() {
  const [toast, setToast] = useToastMessage();
  const terms = useQuery({
    queryKey: ['terms'],
    queryFn: ({ signal }) => getTerms(signal),
    retry: false,
  });
  const opening = useRef(false);

  const open = (row: PolicyRow) => {
    if (opening.current) return;
    opening.current = true;
    const openLatest = async () => {
      if ('url' in row) {
        await openBrowserAsync(row.url);
        return;
      }
      // 아직 못 받았으면 서버 응답을 기다린다. 실패하면 data 가 없어서 공개 문서를 연다
      const list = terms.data ?? (await terms.refetch({ cancelRefetch: false })).data;
      const serverUrl = list?.find((term) => term.termsType === row.termsType)?.url;
      const url = termsUrl(row.termsType, serverUrl);
      if (url) await openBrowserAsync(url);
    };
    openLatest()
      .catch(() => setToast('약관을 열지 못했어요'))
      .finally(() => {
        opening.current = false;
      });
  };

  return (
    <View className="flex-1 bg-surface-standard">
      <TopNavigation type="screen" title="약관 및 정책" onBack={() => router.back()} />
      <ScrollView contentContainerClassName="gap-2 pb-6 pt-4">
        {POLICY_ROWS.map((row) => (
          <MenuRow
            key={row.key}
            label={row.label}
            emphasized={row.emphasized ?? false}
            trailingIcon={CaretRightIcon}
            onPress={() => open(row)}
          />
        ))}
      </ScrollView>
      <ToastOverlay message={toast} />
    </View>
  );
}
