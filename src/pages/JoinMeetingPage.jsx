import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LinkIcon } from '../components/common/Icons';
import { AppFooter } from '../components/layout/AppFooter';
import { AppHeader } from '../components/layout/AppHeader';
import { HowItWorksModal } from '../components/meeting/HowItWorksModal';
import { JoinMeetingForm } from '../components/meeting/JoinMeetingForm';

export function JoinMeetingPage() {
  const navigate = useNavigate();
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);

  const handleSubmit = (meetingId) => {
    navigate(`/meeting/${encodeURIComponent(meetingId)}/setup`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFC]">
      <AppHeader
        onOpenHowItWorks={() => setHowItWorksOpen(true)}
        onOpenJoin={() => navigate('/join')}
      />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-6 sm:p-7">
          <div className="w-10 h-10 rounded-xl bg-[#F2EFFE] text-[#5B3DF5] flex items-center justify-center mb-4">
            <LinkIcon className="w-5 h-5" />
          </div>
          <JoinMeetingForm
            onSubmit={handleSubmit}
            onBack={() => navigate('/')}
          />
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
