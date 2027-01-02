import { Modal } from '@/shared/components';

type Props = {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** E4-1-1 차단하기 모달 (3323:45306). 채팅방 · 게시자 프로필이 같이 쓴다 */
export function BlockConfirmModal({ visible, onConfirm, onCancel }: Props) {
  return (
    <Modal
      visible={visible}
      title="상대방을 차단할까요?"
      description="차단하면 서로의 게시글을 볼 수 없고, 채팅을 주고 받을 수 없어요."
      onRequestClose={onCancel}
      secondary={{ label: '취소', onPress: onCancel }}
      primary={{ label: '차단하기', onPress: onConfirm }}
    />
  );
}
