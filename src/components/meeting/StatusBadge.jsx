import { UsersIcon } from '../common/Icons';

const STATUS_DOT_CLASSES = {
  connected: 'bg-emerald-400',
  waiting: 'bg-amber-400',
  connecting: 'bg-amber-400',
  joining: 'bg-amber-400',
  'participant-left': 'bg-amber-400',
  'connection-lost': 'bg-rose-500',
  reconnecting: 'bg-rose-500',
  'meeting-full': 'bg-rose-500',
};

const STATUS_LABELS = {
  connected: 'Connected',
  waiting: 'Waiting',
  connecting: 'Connecting',
  joining: 'Joining',
  'participant-left': 'Participant left',
  'connection-lost': 'Connection lost',
  reconnecting: 'Connection lost',
  'meeting-full': 'Meeting full',
};

export function StatusBadge({ status = 'waiting', count = '1/2' }) {
  const dotClass = STATUS_DOT_CLASSES[status] || 'bg-amber-400';
  const label = STATUS_LABELS[status] || status;

  return (
    <div className="inline-flex items-center gap-4 text-xs sm:text-sm text-[#D1D5DB]">
      <span className="inline-flex items-center gap-2 font-medium text-white">
        <span className={`w-2 h-2 rounded-full ${dotClass}`} />
        <span>{label}</span>
      </span>
      <span className="inline-flex items-center gap-1.5 text-[#9CA3AF]">
        <UsersIcon className="w-4 h-4" />
        <span>{count}</span>
      </span>
    </div>
  );
}
