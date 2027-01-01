import { exchangeKeys } from '@/features/appointment/chat/api/queryKeys';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import {
  type AppointmentResponse,
  type ConfirmationRequest,
  type ConfirmationResponse,
  confirmExchange,
  getAppointment,
} from '../api/confirmation';
import type { CompletionState, ConfirmResult } from '../types';

/**
 * 서버 교환 확인 정보 → 카드 상태.
 * 응답은 1인 1회라 상대가 먼저 완료(COMPLETED)했어도 나는 NOT_MET 으로 답할 수 있다 (F-2 엇갈림).
 * 상대가 먼저 '서로 합의하고 취소했어요'로 답했고 나는 답하기 전이면 취소사유를 남길 수 있다 (F1-2).
 * 작성 기간이 지났는지(F1-3)는 시간에 따라 바뀌어서 카드가 reasonDeadlineAt 으로 정한다.
 */
export function completionStateOf(confirmation: ConfirmationResponse | null): CompletionState {
  if (confirmation?.result === 'COMPLETED') {
    if (confirmation.myAnswer === 'NOT_MET') return 'disputed';
    if (confirmation.myAnswer === null && !confirmation.autoCompleted) return 'partnerCompleted';
    return 'completed';
  }
  if (confirmation?.result === 'NOT_MET') {
    const partnerCancelledFirst =
      confirmation.myAnswer === null && confirmation.partnerNotMetReason === 'MUTUAL_CANCEL';
    return partnerCancelledFirst ? 'mutualCancelled' : 'cancelled';
  }
  return 'asking';
}

/** 답한 뒤의 카드 상태. 결과가 아직 없으면 null */
function resultOf(appointment: AppointmentResponse): ConfirmResult['state'] | null {
  const state = completionStateOf(appointment.confirmation);
  if (state === 'completed' || state === 'disputed' || state === 'cancelled') return state;
  // 내 답이 반영되지 않은 결과(상대만 완료)는 다시 읽은 경우에만 나온다
  if (state === 'partnerCompleted') return 'completed';
  if (state === 'mutualCancelled') return 'cancelled';
  return null;
}

async function answer(appointmentId: number, body: ConfirmationRequest): Promise<ConfirmResult> {
  try {
    const state = resultOf(await confirmExchange(appointmentId, body));
    if (!state) throw new Error('교환 확인 결과가 없어요.');
    // 교환했어요로 답했는데 취소로 끝났으면 상대가 먼저 교환하지 못했어요로 답한 것
    return { state, byPartner: body.answer === 'DONE' && state === 'cancelled' };
  } catch (error) {
    // 상대가 먼저 답해 결과가 나 있으면 내 응답은 거절될 수 있다. 약속을 다시 읽어 그 결과를 따른다.
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (!status || status >= 500 || status === 401) throw error;
    const latest = await getAppointment(appointmentId);
    // 취소사유를 보냈는데 아직 남길 수 있는 상태 그대로면 사유가 저장되지 않은 것이라 실패로 알린다
    const reasonNotSaved =
      body.answer === 'NOT_MET' && completionStateOf(latest.confirmation) === 'mutualCancelled';
    const state = resultOf(latest);
    if (!state || reasonNotSaved) throw error;
    return { state, byPartner: true };
  }
}

/** F-1 [교환했어요] · [교환하지 못했어요], F2-1 [교환하지 못했어요] 응답 */
export function useConfirmExchange() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId, body }: { appointmentId: number; body: ConfirmationRequest }) =>
      answer(appointmentId, body),
    // 상대가 먼저 답했거나 기간이 지났을 수 있어서 카드를 다시 읽는다
    onError: () => void queryClient.invalidateQueries({ queryKey: exchangeKeys.appointments }),
  });
}
