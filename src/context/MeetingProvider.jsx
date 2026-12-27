import { useMeeting } from '../hooks/meeting/useMeeting';
import { MeetingContext } from './MeetingContext';

const SIGNAL_URL =
  import.meta.env.VITE_SIGNAL_URL || 'http://localhost:4000';

export function MeetingProvider({ children }) {
  const meeting = useMeeting(SIGNAL_URL);
  return (
    <MeetingContext.Provider value={meeting}>
      {children}
    </MeetingContext.Provider>
  );
}
