import { Link } from 'react-router-dom';
import { VideoCameraIcon } from './Icons';

export const APP_NAME = '[APP NAME]';

/**
 * Isolated placeholder Logo component.
 * Replace the icon/wordmark here when the final brand logo is ready.
 */
export function Logo({
  to = '/',
  variant = 'light',
  showText = true,
  className = '',
}) {
  const iconBoxClasses =
    variant === 'dark'
      ? 'bg-[#222536] border border-[#2F3349] text-[#8B7BFF]'
      : 'bg-[#5B3DF5] text-white shadow-sm';

  const textClasses =
    variant === 'dark'
      ? 'text-white'
      : 'text-[#111827]';

  const content = (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg ${iconBoxClasses}`}
      >
        <VideoCameraIcon className="w-4 h-4" />
      </span>
      {showText && (
        <span className={`text-sm font-bold tracking-tight ${textClasses}`}>
          {APP_NAME}
        </span>
      )}
    </span>
  );

  if (!to) return content;

  return (
    <Link to={to} className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] rounded-lg">
      {content}
    </Link>
  );
}
