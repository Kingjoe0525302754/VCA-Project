import {
  ChatIcon,
  MicIcon,
  MicOffIcon,
  PhoneOffIcon,
  VideoCameraIcon,
  VideoOffIcon,
} from '../common/Icons';
import { Button } from '../common/Button';
import { MediaControlButton } from './MediaControlButton';

export function MeetingControlsBar({
  audioEnabled = true,
  videoEnabled = true,
  chatOpen = false,
  unreadCount = 0,
  onToggleAudio,
  onToggleVideo,
  onToggleChat,
  onLeave,
}) {
  return (
    <div className="w-full bg-[#11131D] border-t border-[#222638] px-4 py-3.5 flex items-center justify-center gap-3">
      <MediaControlButton
        active={audioEnabled}
        label={audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
        onClick={onToggleAudio}
      >
        {audioEnabled ? (
          <MicIcon className="w-4 h-4" />
        ) : (
          <MicOffIcon className="w-4 h-4" />
        )}
      </MediaControlButton>

      <MediaControlButton
        active={videoEnabled}
        label={videoEnabled ? 'Turn camera off' : 'Turn camera on'}
        onClick={onToggleVideo}
      >
        {videoEnabled ? (
          <VideoCameraIcon className="w-4 h-4" />
        ) : (
          <VideoOffIcon className="w-4 h-4" />
        )}
      </MediaControlButton>

      <div className="relative">
        <MediaControlButton
          active
          highlight={chatOpen}
          label={chatOpen ? 'Close chat' : 'Open chat'}
          onClick={onToggleChat}
        >
          <ChatIcon className="w-4 h-4" />
        </MediaControlButton>
        {!chatOpen && unreadCount > 0 && (
          <span
            aria-label={`${unreadCount} unread messages`}
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#5B3DF5] text-white text-[10px] font-bold inline-flex items-center justify-center pointer-events-none"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </div>

      <Button variant="danger" size="md" onClick={onLeave} className="px-5 h-11">
        <PhoneOffIcon className="w-4 h-4" />
        <span>Leave</span>
      </Button>
    </div>
  );
}
