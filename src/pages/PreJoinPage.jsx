import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  HeadphonesIcon,
  InfoIcon,
  MicIcon,
  MicOffIcon,
  VideoCameraIcon,
  VideoOffIcon,
} from '../components/common/Icons';
import { AppFooter } from '../components/layout/AppFooter';
import { AppHeader } from '../components/layout/AppHeader';
import { HowItWorksModal } from '../components/meeting/HowItWorksModal';
import { MediaControlButton } from '../components/meeting/MediaControlButton';
import { VideoTile } from '../components/meeting/VideoTile';

export function PreJoinPage() {
  const { meetingId = 'RQW-YRM-FD7' } = useParams();
  const navigate = useNavigate();

  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioOnly, setAudioOnly] = useState(false);
  const [previewStream, setPreviewStream] = useState(null);
  const [deviceWarning, setDeviceWarning] = useState('');
  const streamRef = useRef(null);

  const effectiveVideo = !audioOnly && videoEnabled;
  const trimmedName = displayName.trim();
  const canJoin = trimmedName.length > 0;
  const nameError =
    nameTouched && !canJoin ? 'Please enter your display name to join.' : '';

  // Manage local camera preview stream cleanly
  useEffect(() => {
    let cancelled = false;

    const stopStream = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };

    if (!effectiveVideo) {
      stopStream();
      return undefined;
    }

    async function startPreview() {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          setDeviceWarning('Camera preview requires HTTPS or localhost.');
        }
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        stopStream();
        streamRef.current = stream;
        setPreviewStream(stream);
        setDeviceWarning('');
      } catch (err) {
        if (cancelled) return;
        const reason =
          err.name === 'NotAllowedError'
            ? 'Camera permission was denied. You can still join with audio.'
            : 'Camera is unavailable. You can still join with audio.';
        setDeviceWarning(reason);
        setPreviewStream(null);
      }
    }

    startPreview();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [effectiveVideo]);

  const handleToggleVideo = () => {
    if (audioOnly) return;
    setVideoEnabled((prev) => {
      if (prev) setPreviewStream(null);
      return !prev;
    });
  };

  const handleAudioOnlyChange = (checked) => {
    setAudioOnly(checked);
    if (checked) {
      setVideoEnabled(false);
      setPreviewStream(null);
    }
  };

  const handleJoin = (e) => {
    e.preventDefault();
    setNameTouched(true);
    if (!canJoin) return;

    // Release preview camera before entering the meeting room
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    navigate(`/meeting/${encodeURIComponent(meetingId)}`, {
      state: {
        name: trimmedName,
        audio: audioEnabled,
        video: effectiveVideo,
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFC]">
      <AppHeader
        onOpenHowItWorks={() => setHowItWorksOpen(true)}
        onOpenJoin={() => navigate('/join')}
      />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] transition-colors"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Back to home</span>
        </Link>

        <div className="mt-4">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F2EFFE] text-[#5B3DF5] text-xs font-semibold font-mono">
            <VideoCameraIcon className="w-3.5 h-3.5" />
            <span>{meetingId}</span>
          </span>
        </div>

        <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
          Get ready to join
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Check how you&apos;ll appear before entering the meeting.
        </p>

        {/* Video preview card */}
        <section className="mt-6 rounded-2xl bg-[#131622] border border-[#23273A] p-3.5 sm:p-4 shadow-sm">
          <VideoTile
            name={trimmedName ? `${trimmedName} (You)` : 'Preview (You)'}
            stream={effectiveVideo ? previewStream : null}
            muted
            isLocal
            audioEnabled={audioEnabled}
            videoEnabled={effectiveVideo}
            className="min-h-[240px] sm:min-h-[340px]"
          />

          <div className="mt-3.5 flex items-center justify-center gap-2.5">
            <MediaControlButton
              active={audioEnabled}
              label={audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
              onClick={() => setAudioEnabled((prev) => !prev)}
            >
              {audioEnabled ? (
                <MicIcon className="w-4 h-4" />
              ) : (
                <MicOffIcon className="w-4 h-4" />
              )}
            </MediaControlButton>

            <MediaControlButton
              active={effectiveVideo}
              disabled={audioOnly}
              label={effectiveVideo ? 'Turn camera off' : 'Turn camera on'}
              onClick={handleToggleVideo}
            >
              {effectiveVideo ? (
                <VideoCameraIcon className="w-4 h-4" />
              ) : (
                <VideoOffIcon className="w-4 h-4" />
              )}
            </MediaControlButton>
          </div>
        </section>

        {/* Meeting setup form card */}
        <section className="mt-5 rounded-2xl bg-white border border-[#E5E7EB] p-5 sm:p-6 shadow-xs">
          <h2 className="text-base font-bold text-[#111827]">Meeting setup</h2>

          <form onSubmit={handleJoin} noValidate className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="display-name-input"
                className="block text-xs font-semibold text-[#111827] mb-1.5"
              >
                Display name <span className="text-rose-500">*</span>
              </label>
              <input
                id="display-name-input"
                type="text"
                required
                maxLength={40}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                onBlur={() => setNameTouched(true)}
                placeholder="e.g. Maya Chen"
                aria-invalid={Boolean(nameError)}
                className={`w-full px-3.5 py-2.5 text-sm text-[#111827] placeholder-[#9CA3AF] bg-white border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent ${
                  nameError
                    ? 'border-rose-400 focus:ring-rose-500'
                    : 'border-[#E5E7EB] focus:ring-[#5B3DF5]'
                }`}
              />
              {nameError && (
                <p className="mt-1.5 text-xs text-rose-600" role="alert">
                  {nameError}
                </p>
              )}
            </div>

            <label className="flex items-center gap-3 px-3.5 py-3 rounded-xl border border-[#E5E7EB] hover:bg-[#FAFAFC] cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={audioOnly}
                onChange={(e) => handleAudioOnlyChange(e.target.checked)}
                className="w-4 h-4 rounded border-[#D1D5DB] text-[#5B3DF5] focus:ring-[#5B3DF5]"
              />
              <HeadphonesIcon className="w-4 h-4 text-[#4B5563]" />
              <span className="text-sm font-medium text-[#111827]">
                Join with audio only
              </span>
            </label>

            {deviceWarning ? (
              <div
                role="alert"
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs"
              >
                <InfoIcon className="w-4 h-4 shrink-0" />
                <span>{deviceWarning}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F2EFFE] text-[#5B3DF5] text-xs">
                <InfoIcon className="w-4 h-4 shrink-0" />
                <span>
                  Your display name will be visible to the other participant in
                  the meeting.
                </span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={!canJoin}
              className="w-full"
            >
              <span>Join meeting</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Button>
          </form>
        </section>
      </main>

      <AppFooter onOpenHowItWorks={() => setHowItWorksOpen(true)} />

      <HowItWorksModal
        isOpen={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
      />
    </div>
  );
}
