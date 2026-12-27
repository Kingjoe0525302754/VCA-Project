import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CopyIcon, MoreHorizontalIcon } from '../common/Icons';
import { Logo } from '../common/Logo';
import { StatusBadge } from './StatusBadge';

export function MeetingHeader({
  meetingId = 'RQW-YRM-FD7',
  status = 'waiting',
  participantCount = '1/2',
  inviteLink = '',
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const resolvedLink =
    inviteLink || `${window.location.origin}/meeting/${meetingId}/setup`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard?.writeText(resolvedLink);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setMenuOpen(false);
      }, 1200);
    } catch {
      setMenuOpen(false);
    }
  };

  return (
    <header className="w-full bg-[#11131D] border-b border-[#222638] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <Logo to={null} variant="dark" showText={false} />
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-white leading-tight truncate">
            Video meeting
          </h1>
          <p className="text-xs text-[#9CA3AF] font-mono truncate">{meetingId}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <StatusBadge status={status} count={participantCount} />

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Meeting options"
            className="w-9 h-9 rounded-xl bg-[#1D2030] border border-[#2C3147] text-[#D1D5DB] hover:text-white hover:bg-[#262A3E] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <MoreHorizontalIcon className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl bg-[#1B1E2E] border border-[#2D3248] shadow-xl py-1.5 z-30">
              <button
                type="button"
                onClick={handleCopyInvite}
                className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#E5E7EB] hover:bg-[#262B40] flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <CheckIcon className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Invitation link copied</span>
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-4 h-4 text-[#9CA3AF]" />
                    <span>Copy invitation link</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
