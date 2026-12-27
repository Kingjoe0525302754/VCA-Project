import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMeetingContext } from '../context/MeetingContext';
import { buildInviteLink, isValidMeetingId } from '../utils/meetingLinks';
import { Button } from '../components/common/Button';
import {
  ChatIcon,
  ExpandIcon,
  LinkIcon,
  MicIcon,
  VideoCameraIcon,
} from '../components/common/Icons';
import { AppFooter } from '../components/layout/AppFooter';
import { AppHeader } from '../components/layout/AppHeader';
import { HowItWorksModal } from '../components/meeting/HowItWorksModal';
import { JoinMeetingModal } from '../components/meeting/JoinMeetingModal';
import { NewMeetingModal } from '../components/meeting/NewMeetingModal';
import { StatusBadge } from '../components/meeting/StatusBadge';
import { VideoTile } from '../components/meeting/VideoTile';

export function HomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { createMeeting, ready, error } = useMeetingContext();
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [newMeetingId, setNewMeetingId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    const queryMeeting = searchParams.get('meeting')?.trim();
    if (queryMeeting && isValidMeetingId(queryMeeting)) {
      navigate(`/meeting/${encodeURIComponent(queryMeeting)}/setup`, {
        replace: true,
      });
    }
  }, [searchParams, navigate]);

  const handleCreateMeeting = async () => {
    if (!ready || creating) return;
    setCreating(true);
    setCreateError('');
    const id = await createMeeting();
    setCreating(false);
    if (id) {
      setNewMeetingId(id);
    } else {
      setCreateError(error?.message || 'Unable to create meeting. Please check that the signalling server is running.');
    }
  };

  const handleJoinSubmit = (meetingId) => {
    setJoinOpen(false);
    navigate(`/meeting/${encodeURIComponent(meetingId)}/setup`);
  };

  const handleEnterMeeting = (id) => {
    setNewMeetingId(null);
    navigate(`/meeting/${encodeURIComponent(id)}/setup`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <AppHeader
        onOpenHowItWorks={() => setHowItWorksOpen(true)}
        onOpenJoin={() => setJoinOpen(true)}
      />

      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 pt-12 pb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2EFFE] text-[#5B3DF5] text-[11px] font-semibold tracking-wider uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[#5B3DF5]" />
          <span>Built for one-to-one</span>
        </div>

        <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight text-center leading-[1.12] text-[#111827] max-w-2xl">
          Good conversations.
          <span className="block text-[#5B3DF5]">Better connections.</span>
        </h1>

        <p className="mt-4 text-sm sm:text-base text-[#6B7280] text-center max-w-md leading-relaxed">
          Simple, browser-based video calls for two. Create a link, share it,
          and meet face to face.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            variant="primary"
            size="lg"
            disabled={!ready || creating}
            onClick={handleCreateMeeting}
          >
            <VideoCameraIcon className="w-4 h-4" />
            <span>{creating ? 'Creating...' : 'New meeting'}</span>
          </Button>

          <Button
            variant="secondary"
            size="lg"
            onClick={() => setJoinOpen(true)}
          >
            <LinkIcon className="w-4 h-4" />
            <span>Join meeting</span>
          </Button>
        </div>

        {createError && (
          <p className="mt-3 text-xs text-rose-600 text-center" role="alert">
            {createError}
          </p>
        )}

        {/* Interactive Meeting Room Preview Card */}
        <section className="mt-12 w-full max-w-3xl">
          <div className="rounded-3xl bg-[#131622] border border-[#23273A] p-4 sm:p-5 shadow-[0_24px_60px_-15px_rgba(17,24,39,0.22)]">
            <div className="flex items-center justify-between pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#252442] text-[#8B7BFF] inline-flex items-center justify-center">
                  <VideoCameraIcon className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white">
                  Demo meeting
                </span>
              </div>

              <StatusBadge status="connected" count="2 / 2" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <VideoTile
                name="Maya Chen (You)"
                isLocal
                videoEnabled={false}
                audioEnabled
                className="min-h-[190px] sm:min-h-[210px]"
              />
              <VideoTile
                name="Alex Morgan"
                videoEnabled={false}
                audioEnabled
                className="min-h-[190px] sm:min-h-[210px]"
              />
            </div>

            <div className="relative mt-4 flex items-center justify-center">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-[#222638] border border-[#2F344C] text-[#D1D5DB] inline-flex items-center justify-center">
                  <MicIcon className="w-4 h-4" />
                </span>
                <span className="w-10 h-10 rounded-xl bg-[#222638] border border-[#2F344C] text-[#D1D5DB] inline-flex items-center justify-center">
                  <VideoCameraIcon className="w-4 h-4" />
                </span>
                <span className="w-10 h-10 rounded-xl bg-[#222638] border border-[#2F344C] text-[#D1D5DB] inline-flex items-center justify-center">
                  <ChatIcon className="w-4 h-4" />
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate('/meeting/DEMO-24')}
                aria-label="Explore the meeting room"
                className="absolute right-0 w-10 h-10 rounded-xl bg-[#222638] border border-[#2F344C] text-[#D1D5DB] hover:text-white hover:bg-[#2C3147] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ExpandIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => navigate('/meeting/DEMO-24')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] transition-colors cursor-pointer"
            >
              <span>Explore the meeting room</span>
              <ExpandIcon className="w-3 h-3" />
            </button>
          </div>
        </section>
      </main>

      <AppFooter onOpenHowItWorks={() => setHowItWorksOpen(true)} />

      <HowItWorksModal
        isOpen={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
      />

      <JoinMeetingModal
        isOpen={joinOpen}
        onClose={() => setJoinOpen(false)}
        onSubmit={handleJoinSubmit}
      />

      <NewMeetingModal
        isOpen={Boolean(newMeetingId)}
        onClose={() => setNewMeetingId(null)}
        meetingId={newMeetingId || ''}
        inviteLink={buildInviteLink(newMeetingId)}
        onEnterMeeting={handleEnterMeeting}
      />
    </div>
  );
}
