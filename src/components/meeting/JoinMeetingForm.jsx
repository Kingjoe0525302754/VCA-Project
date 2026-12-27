import { useState } from 'react';
import { parseMeetingInput } from '../../utils/meetingLinks';
import { ArrowLeftIcon, ArrowRightIcon } from '../common/Icons';
import { Button } from '../common/Button';

export function JoinMeetingForm({ onSubmit, onBack, backLabel = 'Back to home' }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setValue(e.target.value);
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const meetingId = parseMeetingInput(value);
    if (!meetingId) {
      setError('Enter a valid meeting ID or invitation link.');
      return;
    }
    onSubmit?.(meetingId);
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-[#111827]">Join a meeting</h2>
      <p className="mt-1 text-sm text-[#6B7280]">
        Enter the meeting ID or paste the invitation link you received.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="meeting-id-input"
            className="block text-xs font-semibold text-[#111827] mb-1.5"
          >
            Meeting ID or invitation link
          </label>
          <input
            id="meeting-id-input"
            type="text"
            value={value}
            onChange={handleChange}
            placeholder="e.g. ABC-DEF-GH2"
            aria-invalid={Boolean(error)}
            className={`w-full px-3.5 py-2.5 text-sm text-[#111827] placeholder-[#9CA3AF] bg-white border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent ${
              error
                ? 'border-rose-400 focus:ring-rose-500'
                : 'border-[#E5E7EB] focus:ring-[#5B3DF5]'
            }`}
          />
          {error ? (
            <p className="mt-1.5 text-xs text-rose-600" role="alert">
              {error}
            </p>
          ) : (
            <p className="mt-2 text-xs text-[#6B7280]">
              To explore a sample call, use meeting ID{' '}
              <button
                type="button"
                onClick={() => {
                  setValue('DEMO-24');
                  setError('');
                }}
                className="font-medium text-[#5B3DF5] hover:underline cursor-pointer"
              >
                DEMO-24
              </button>
              .
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={!value.trim()}
          className="w-full"
        >
          <span>Join meeting</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Button>
      </form>

      {onBack && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] transition-colors cursor-pointer"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
}
