/**
 * Parses a raw meeting ID or pasted invitation URL into a clean meeting ID.
 * Returns null if the input is empty or invalid.
 */
export function parseMeetingInput(rawValue) {
  const trimmed = String(rawValue || '').trim();
  if (!trimmed) return null;

  // Handle full URLs or relative paths
  if (trimmed.includes('://') || trimmed.startsWith('/')) {
    try {
      const url = new URL(trimmed, window.location.origin);
      const queryId = url.searchParams.get('meeting');
      if (queryId && isValidMeetingId(queryId.trim())) {
        return queryId.trim();
      }

      const match = url.pathname.match(/\/meeting\/([^/]+)/);
      if (match?.[1]) {
        const decoded = decodeURIComponent(match[1]).trim();
        return isValidMeetingId(decoded) ? decoded : null;
      }
      return null;
    } catch {
      return null;
    }
  }

  return isValidMeetingId(trimmed) ? trimmed : null;
}

export function isValidMeetingId(id) {
  return /^[A-Za-z0-9_-]{3,64}$/.test(id);
}

export function buildInviteLink(meetingId) {
  if (!meetingId) return '';
  return `${window.location.origin}/meeting/${encodeURIComponent(meetingId)}/setup`;
}
