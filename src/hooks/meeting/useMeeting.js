import { useEffect, useState } from 'react';
import { createMeetingClient, initialState } from './meetingClient';

export function useMeeting(serverUrl) {
  const [state, setState] = useState(initialState);
  const [client, setClient] = useState(null);

  useEffect(() => {
    const c = createMeetingClient(serverUrl, setState);
    setClient(c);
    return () => c.destroy();
  }, [serverUrl]);

  return { ...state, ready: !!client, ...client };
}
