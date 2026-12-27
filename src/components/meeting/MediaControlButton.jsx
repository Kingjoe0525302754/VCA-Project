export function MediaControlButton({
  active = false,
  highlight = false,
  label,
  onClick,
  disabled = false,
  children,
}) {
  let stateClasses =
    'bg-[#232738] text-[#E5E7EB] border-[#31364B] hover:bg-[#2C3147]';

  if (highlight) {
    stateClasses =
      'bg-[#5B3DF5] text-white border-[#6E54F7] hover:bg-[#4E32DE]';
  } else if (!active) {
    stateClasses =
      'bg-[#2A2029] text-[#F87171] border-[#4A2C34] hover:bg-[#382732]';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`w-11 h-11 rounded-xl border inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] ${stateClasses}`}
    >
      {children}
    </button>
  );
}
