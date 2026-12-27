import { useEffect, useRef } from 'react';
import { Avatar } from '../common/Avatar';
import { MicIcon, MicOffIcon } from '../common/Icons';

export function VideoTile({
  name = 'Guest',
  stream = null,
  muted = false,
  audioEnabled = true,
  videoEnabled = true,
  isLocal = false,
  avatarSrc = null,
  className = '',
}) {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.srcObject = stream || null;
  }, [stream]);

  const hasLiveVideo =
    Boolean(stream) &&
    videoEnabled &&
    stream.getVideoTracks().some((t) => t.readyState === 'live' && t.enabled);

  return (
    <div
      className={`relative w-full h-full min-h-[240px] sm:min-h-[320px] rounded-2xl overflow-hidden bg-[#171A26] ${
        isLocal
          ? 'border border-[#6D56F5] shadow-[0_0_0_1px_rgba(109,86,245,0.35)]'
          : 'border border-[#262A3C]'
      } ${className}`}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        className={`w-full h-full object-cover ${
          isLocal ? '-scale-x-100' : ''
        } ${hasLiveVideo ? 'block' : 'hidden'}`}
      />

      {!hasLiveVideo && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#171A26]">
          <Avatar name={name} src={avatarSrc} size="lg" />
        </div>
      )}

      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 pointer-events-none">
        <span className="px-3 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-white text-xs font-medium truncate max-w-[75%]">
          {name}
        </span>

        <span
          className={`w-8 h-8 rounded-lg backdrop-blur-xs inline-flex items-center justify-center ${
            audioEnabled
              ? 'bg-black/60 text-white'
              : 'bg-rose-500/80 text-white'
          }`}
        >
          {audioEnabled ? (
            <MicIcon className="w-4 h-4" />
          ) : (
            <MicOffIcon className="w-4 h-4" />
          )}
        </span>
      </div>
    </div>
  );
}
