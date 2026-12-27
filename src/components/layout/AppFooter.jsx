import { InfoIcon } from '../common/Icons';
import { APP_NAME } from '../common/Logo';

export function AppFooter({ onOpenHowItWorks }) {
  return (
    <footer className="w-full bg-white border-t border-[#F1F2F6] mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between text-xs text-[#6B7280]">
        <span>© 2026 {APP_NAME}</span>
        <button
          type="button"
          onClick={onOpenHowItWorks}
          className="inline-flex items-center gap-1.5 font-medium text-[#4B5563] hover:text-[#111827] transition-colors cursor-pointer"
        >
          <InfoIcon className="w-3.5 h-3.5" />
          <span>How it works</span>
        </button>
      </div>
    </footer>
  );
}
