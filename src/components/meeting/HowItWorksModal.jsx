import { InfoIcon } from '../common/Icons';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

const STEPS = [
  'Create a meeting and copy its invitation link.',
  'Enter the lobby to set your name and choose how to join.',
  'Use the call controls to manage your camera, microphone, and chat.',
];

export function HowItWorksModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} icon={<InfoIcon className="w-5 h-5" />}>
      <h2 className="text-xl font-bold text-[#111827]">How it works</h2>
      <p className="mt-1 text-sm text-[#6B7280]">
        A focused meeting for two, right in your browser.
      </p>

      <ol className="mt-5 space-y-3.5">
        {STEPS.map((step, index) => (
          <li key={step} className="flex items-start gap-3">
            <span className="mt-0.5 w-6 h-6 rounded-full bg-[#F2EFFE] text-[#5B3DF5] text-xs font-semibold inline-flex items-center justify-center shrink-0">
              {index + 1}
            </span>
            <span className="text-sm text-[#374151] leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>

      <div className="mt-6">
        <Button variant="primary" size="lg" className="w-full" onClick={onClose}>
          Got it
        </Button>
      </div>
    </Modal>
  );
}
