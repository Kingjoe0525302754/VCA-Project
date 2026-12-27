import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { CloseIcon, InfoIcon } from '../components/common/Icons';
import { LeaveMeetingModal } from '../components/meeting/LeaveMeetingModal';
import { MeetingChatPanel } from '../components/meeting/MeetingChatPanel';
import { MeetingControlsBar } from '../components/meeting/MeetingControlsBar';
import { MeetingHeader } from '../components/meeting/MeetingHeader';
import { RoomStatusCard } from '../components/meeting/RoomStatusCard';
import { VideoTile } from '../components/meeting/VideoTile';
import { useMeetingContext } from '../context/MeetingContext';
import { buildInviteLink } from '../utils/meetingLinks';

export function MeetingRoomPage() {
  const { meetingId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const {
    ready,
    status,
    localStream,
    remoteStream,
    peer,
    media,
    messages,
    error,
    join,
    leave,
    toggleAudio,
    toggleVideo,
    sendMessage,
  } = useMeetingContext();

  const joinOptions = location.state;
  const displayName = joinOptions?.name?.trim() || '';
  const inviteLink = buildInviteLink(meetingId);

  const [chatOpen, setChatOpen] = useState(false);
  const [seenCount, setSeenCount] = useState(0);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [dismissedError, setDismissedError] = useState(null);
  const [lastPeerName, setLastPeerName] = useState('');
  const joinedRef = useRef(false);

  // Redirect to pre-join setup if the user navigated directly without a display name
  useEffect(() => {
    if (!displayName && meetingId) {
      navigate(`/meeting/${encodeURIComponent(meetingId)}/setup`, {
        replace: true,
      });
    }
  }, [displayName, meetingId, navigate]);

  // Join the meeting once the client is ready and clean up on unmount
  useEffect(() => {
    if (!ready || !displayName || !meetingId || joinedRef.current) return;
    joinedRef.current = true;
    join(meetingId, {
      name: displayName,
      audio: joinOptions?.audio ?? true,
      video: joinOptions?.video ?? true,
    });
  }, [ready, displayName, meetingId, join, joinOptions?.audio, joinOptions?.video]);

  useEffect(() => {
    return () => {
      if (joinedRef.current) {
        leave();
        joinedRef.current = false;
      }
    };
  }, [leave]);

  // Track the last connected peer's name so we can show "<Name> left the meeting"
  if (peer?.name && peer.name !== lastPeerName) {
    setLastPeerName(peer.name);
  }

  // Derive UI room status from useMeeting state + error codes
  let uiStatus = 'waiting';
  let participantCount = '1/2';

  if (error?.code === 'MEETING_FULL') {
    uiStatus = 'meeting-full';
    participantCount = '2/2';
  } else if (error?.code === 'NOT_FOUND') {
    uiStatus = 'not-found';
    participantCount = '0/2';
  } else if (
    status === 'reconnecting' ||
    error?.code === 'SERVER_UNREACHABLE' ||
    error?.code === 'CONNECTION_FAILED'
  ) {
    uiStatus = 'connection-lost';
    participantCount = '0/2';
  } else if (status === 'connected' && peer) {
    uiStatus = 'connected';
    participantCount = '2/2';
  } else if (status === 'connecting' && peer) {
    uiStatus = 'connecting';
    participantCount = '2/2';
  } else if (status === 'waiting' && lastPeerName) {
    uiStatus = 'participant-left';
    participantCount = '1/2';
  }

  const unreadCount = chatOpen ? 0 : Math.max(0, messages.length - seenCount);

  const handleToggleChat = () => {
    setChatOpen((prev) => {
      const next = !prev;
      if (next) setSeenCount(messages.length);
      return next;
    });
  };

  const handleConfirmLeave = () => {
    setLeaveModalOpen(false);
    leave();
    joinedRef.current = false;
    navigate(`/meeting/${encodeURIComponent(meetingId)}/left`);
  };

  const activeBannerError =
    error &&
    error.code !== 'MEETING_FULL' &&
    error.code !== 'NOT_FOUND' &&
    error.message !== dismissedError
      ? error
      : null;

  if (!displayName) return null;

  return (
    <div className="h-screen flex flex-col bg-[#0F111A] text-white overflow-hidden">
      <MeetingHeader
        meetingId={meetingId}
        status={uiStatus}
        participantCount={participantCount}
        inviteLink={inviteLink}
      />

      {activeBannerError && (
        <div
          role="alert"
          className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 text-xs text-amber-200 flex items-center justify-between gap-3"
        >
          <span className="inline-flex items-center gap-2">
            <InfoIcon className="w-4 h-4 shrink-0 text-amber-300" />
            <span>{activeBannerError.message}</span>
          </span>
          <button
            type="button"
            onClick={() => setDismissedError(activeBannerError.message)}
            aria-label="Dismiss error"
            className="p-1 rounded hover:bg-amber-500/20 cursor-pointer"
          >
            <CloseIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex-1 flex min-h-0">
        <main className="flex-1 p-4 sm:p-6 flex items-center justify-center min-w-0">
          <div className="w-full max-w-6xl h-full max-h-[640px] grid grid-cols-1 md:grid-cols-2 gap-4">
            <VideoTile
              name={`${displayName} (You)`}
              stream={localStream}
              muted
              isLocal
              audioEnabled={media.audio}
              videoEnabled={media.video}
            />

            {uiStatus === 'connected' ? (
              <VideoTile
                name={peer?.name || 'Participant'}
                stream={remoteStream}
                audioEnabled={peer?.media?.audio ?? true}
                videoEnabled={peer?.media?.video ?? false}
              />
            ) : (
              <RoomStatusCard
                variant={uiStatus}
                participantName={lastPeerName || 'Participant'}
                inviteLink={inviteLink}
                onRejoin={() =>
                  navigate(`/meeting/${encodeURIComponent(meetingId)}/setup`)
                }
              />
            )}
          </div>
        </main>

        <MeetingChatPanel
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          messages={messages}
          onSendMessage={sendMessage}
          currentUserName={displayName}
          peerId={peer?.id || null}
        />
      </div>

      <MeetingControlsBar
        audioEnabled={media.audio}
        videoEnabled={media.video}
        chatOpen={chatOpen}
        unreadCount={unreadCount}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleChat={handleToggleChat}
        onLeave={() => setLeaveModalOpen(true)}
      />

      <LeaveMeetingModal
        isOpen={leaveModalOpen}
        onStay={() => setLeaveModalOpen(false)}
        onConfirmLeave={handleConfirmLeave}
      />
    </div>
  );
}
