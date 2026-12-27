import { LinkIcon } from '../common/Icons';
import { Modal } from '../common/Modal';
import { JoinMeetingForm } from './JoinMeetingForm';

export function JoinMeetingModal({ isOpen, onClose, onSubmit }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} icon={<LinkIcon className="w-5 h-5" />}>
      <JoinMeetingForm onSubmit={onSubmit} onBack={onClose} />
    </Modal>
  );
}
