import { ArrowRightIcon } from '../common/Icons';
import { Button } from '../common/Button';
import { Logo } from '../common/Logo';

export function AppHeader({ onOpenHowItWorks, onOpenJoin }) {
  return (
    <header className="w-full bg-white border-b border-[#F1F2F6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Logo to="/" variant="light" />

        <nav className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={onOpenHowItWorks}
            className="text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors cursor-pointer"
          >
            How it works
          </button>

          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenJoin}
            className="px-4 py-2 text-sm rounded-xl"
          >
            <span>Join meeting</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Button>
        </nav>
      </div>
    </header>
  );
}
