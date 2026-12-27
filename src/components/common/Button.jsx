const VARIANT_CLASSES = {
  primary:
    'bg-[#5B3DF5] text-white hover:bg-[#4D30E0] active:bg-[#4327CC] disabled:bg-[#E2DCF9] disabled:text-white disabled:cursor-not-allowed shadow-xs',
  secondary:
    'bg-white text-[#111827] border border-[#E5E7EB] hover:bg-[#F9FAFB] active:bg-[#F3F4F6] disabled:opacity-50 disabled:cursor-not-allowed',
  danger:
    'bg-[#C81E3D] text-white hover:bg-[#B01834] active:bg-[#99152D] disabled:opacity-50 disabled:cursor-not-allowed',
  ghost:
    'bg-transparent text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F4F6] disabled:opacity-50 disabled:cursor-not-allowed',
  dark:
    'bg-[#222536] text-white border border-[#32364C] hover:bg-[#2B2F44] disabled:opacity-50 disabled:cursor-not-allowed',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-5 py-3 text-sm rounded-xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] focus-visible:ring-offset-2 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
