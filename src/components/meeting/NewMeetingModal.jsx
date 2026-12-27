import { useState } from 'react';
import { ArrowRightIcon, CheckIcon, CopyIcon } from '../common/Icons';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

export function NewMeetingModal({
  isOpen,
  onClose,
  meetingId = '9T6-29J-WZV',
  inviteLink = '',
  onEnterMeeting,
}) {
  const [copied, setCopied] = useState(false);
  const resolvedLink =
    inviteLink || `${window.location.origin}/meeting/${meetingId}/setup`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(resolvedLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} icon={<CheckIcon className="w-5 h-5" />}>
      <h2 className="text-xl font-bold text-[#111827]">Your meeting is ready</h2>
      <p className="mt-1 text-sm text-[#6B7280]">
        Send the invitation link to one person, then join when you&apos;re ready.
      </p>

      <div className="mt-5 px-4 py-3 rounded-xl bg-[#F5F3FF] flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-[#6B7280]">Meeting ID</span>
        <span className="text-sm font-bold tracking-wide text-[#5B3DF5] font-mono">
          {meetingId}
        </span>
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold text-[#111827] mb-1.5">Invitation link</p>
        <div className="flex items-stretch gap-2">
          <div className="flex-1 min-w-0 px-3 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#FAFAFC] text-xs text-[#4B5563] truncate">
            {resolvedLink}
          </div>
          <Button variant="secondary" size="sm" onClick={handleCopy} className="shrink-0">
            {copied ? (
              <>
                <CheckIcon className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <CopyIcon className="w-3.5 h-3.5" />
                <span>Copy link</span>
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="mt-6">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={() => onEnterMeeting?.(meetingId)}
        >
          <span>Enter meeting</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Button>
      </div>
    </Modal>
  );
}
