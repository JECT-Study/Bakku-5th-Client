import { useQuery } from '@tanstack/react-query';

import { getMyInfo, getNoShows, type NoShowResponse } from '../api/mypageApi';
import { mypageKeys } from '../api/queryKeys';

/**
 * 노쇼 기록과 개수. 개수는 MB-2 값이 먼저고, 서버가 주지 않으면(null) 목록에서 센다.
 * countOnly: 개수만 필요한 화면. MB-2 에 개수가 있으면 목록을 읽지 않는다
 */
export function useNoShows({ countOnly = false }: { countOnly?: boolean } = {}) {
  const me = useQuery({ queryKey: mypageKeys.me, queryFn: getMyInfo });
  const summary = me.data?.noShow;
  const list = useQuery({
    queryKey: mypageKeys.noShows,
    queryFn: () => getNoShows(),
    enabled: !countOnly || (!!me.data && !summary),
  });

  // 인정되지 않은 건(DISMISSED)은 보여주지 않는다
  const noShows = list.data?.content.filter((item) => item.status !== 'DISMISSED');
  const countOf = (status: NoShowResponse['status']) =>
    noShows?.filter((item) => item.status === status).length;

  return {
    noShows,
    confirmedCount: summary?.confirmedCount ?? countOf('CONFIRMED'),
    pendingCount: summary?.pendingCount ?? countOf('PENDING'),
    isError: list.isError,
    refetch: list.refetch,
  };
}
