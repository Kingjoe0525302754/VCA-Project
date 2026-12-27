import { createContext, useContext } from 'react';

export const MeetingContext = createContext(null);

export function useMeetingContext() {
  const ctx = useContext(MeetingContext);
  if (!ctx) {
    throw new Error('useMeetingContext must be used within MeetingProvider');
  }
  return ctx;
}
