import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { ArrowRightIcon, PhoneOffIcon } from '../components/common/Icons';
import { AppFooter } from '../components/layout/AppFooter';
import { AppHeader } from '../components/layout/AppHeader';
import { HowItWorksModal } from '../components/meeting/HowItWorksModal';

export function MeetingLeftPage() {
  const { meetingId = 'RQW-YRM-FD7' } = useParams();
  const navigate = useNavigate();
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFC]">
      <AppHeader
        onOpenHowItWorks={() => setHowItWorksOpen(true)}
        onOpenJoin={() => navigate('/join')}
      />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-8 text-center">
          <div className="w-11 h-11 rounded-xl bg-[#F2EFFE] text-[#5B3DF5] inline-flex items-center justify-center mb-4">
            <PhoneOffIcon className="w-5 h-5" />
          </div>

          <h1 className="text-2xl font-bold text-[#111827]">
            You left the meeting
          </h1>
          <p className="mt-2 text-sm text-[#6B7280] leading-relaxed">
            Your call has ended on this device. You can rejoin the same meeting
            if you&apos;re not done yet.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="primary"
              size="md"
              onClick={() =>
                navigate(`/meeting/${encodeURIComponent(meetingId)}/setup`)
              }
            >
              <span>Rejoin meeting</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={() => navigate('/')}
            >
              Back to home
            </Button>
          </div>
        </div>
      </main>

      <AppFooter onOpenHowItWorks={() => setHowItWorksOpen(true)} />

      <HowItWorksModal
        isOpen={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
      />
    </div>
  );
}
