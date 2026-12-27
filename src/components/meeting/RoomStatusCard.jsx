import { useState } from 'react';
import { ArrowRightIcon, CheckIcon, CopyIcon, UsersIcon, WifiOffIcon } from '../common/Icons';
import { Button } from '../common/Button';

export function RoomStatusCard({
  variant = 'waiting',
  participantName = 'Participant',
  inviteLink = '',
  onRejoin,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(inviteLink || window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const configs = {
    waiting: {
      icon: <UsersIcon className="w-5 h-5" />,
      title: 'Waiting for someone to join',
      description: 'Share your meeting link to invite the other participant.',
      actionType: 'copy',
    },
    'participant-left': {
      icon: <UsersIcon className="w-5 h-5" />,
      title: `${participantName} left the meeting`,
      description: 'You can stay here or share the invitation again.',
      actionType: 'copy',
    },
    'connection-lost': {
      icon: <WifiOffIcon className="w-5 h-5" />,
      title: 'Connection lost',
      description: 'Check your connection, then try joining again.',
      actionType: 'rejoin',
    },
    'meeting-full': {
      icon: <UsersIcon className="w-5 h-5" />,
      title: 'This meeting is full',
      description: 'Only two people can join. Try again when a spot opens up.',
      actionType: 'rejoin',
    },
    'not-found': {
      icon: <WifiOffIcon className="w-5 h-5" />,
      title: 'Meeting not found',
      description: 'This meeting does not exist or has expired.',
      actionType: 'rejoin',
    },
    connecting: {
      icon: <UsersIcon className="w-5 h-5" />,
      title: 'Connecting to participant...',
      description: 'Establishing your peer-to-peer video connection.',
      actionType: 'copy',
    },
  };

  const config = configs[variant] || configs.waiting;

  return (
    <div className="w-full h-full min-h-[240px] sm:min-h-[320px] rounded-2xl bg-[#151824] border border-[#25293B] flex flex-col items-center justify-center text-center p-6">
      <div className="w-11 h-11 rounded-xl bg-[#252442] text-[#8B7BFF] flex items-center justify-center mb-4">
        {config.icon}
      </div>

      <h2 className="text-lg font-semibold text-white">{config.title}</h2>
      <p className="mt-1.5 text-xs sm:text-sm text-[#9CA3AF] max-w-xs leading-relaxed">
        {config.description}
      </p>

      <div className="mt-5">
        {config.actionType === 'copy' ? (
          <Button variant="dark" size="md" onClick={handleCopy}>
            {copied ? (
              <>
                <CheckIcon className="w-4 h-4 text-emerald-400" />
                <span>Invitation copied</span>
              </>
            ) : (
              <>
                <CopyIcon className="w-4 h-4" />
                <span>Copy invitation</span>
              </>
            )}
          </Button>
        ) : (
          <Button variant="primary" size="md" onClick={onRejoin}>
            <span>Rejoin meeting</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
