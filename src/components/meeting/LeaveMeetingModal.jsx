import { PhoneOffIcon } from '../common/Icons';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

export function LeaveMeetingModal({ isOpen, onStay, onConfirmLeave }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onStay}
      maxWidth="max-w-sm"
      icon={<PhoneOffIcon className="w-5 h-5" />}
    >
      <h2 className="text-xl font-bold text-[#111827]">Leave this meeting?</h2>
      <p className="mt-1.5 text-sm text-[#6B7280]">
        You can rejoin using the same meeting link.
      </p>

      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="secondary" size="md" onClick={onStay}>
          Stay in meeting
        </Button>
        <Button variant="danger" size="md" onClick={onConfirmLeave}>
          Leave meeting
        </Button>
      </div>
    </Modal>
  );
}
