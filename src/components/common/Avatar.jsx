/**
 * Isolated Avatar component.
 * Displays an image if `src` is provided, otherwise renders clean initials.
 * Swap or extend this single file when real user/sample photos are added.
 */
function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const SIZE_CLASSES = {
  sm: 'w-10 h-10 text-sm',
  md: 'w-16 h-16 text-xl',
  lg: 'w-20 h-20 text-2xl',
};

export function Avatar({ name = 'Guest', src = null, size = 'lg', className = '' }) {
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.lg;

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeClass} rounded-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClass} rounded-full bg-[#2B2F44] border border-[#3D425E] text-[#E5E7EB] font-semibold inline-flex items-center justify-center select-none ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
