// Framework-free WebRTC + Socket.IO logic. React uses it through useMeeting.js.
import { io } from 'socket.io-client';

const initialState = {
  status: 'idle', // idle | joining | waiting | connecting | connected | reconnecting
  meetingId: null, localStream: null, remoteStream: null,
  peer: null, // { id, name, media: { audio, video } }
  media: { audio: false, video: false },
  messages: [], error: null, // { code, message }
};

export function createMeetingClient(serverUrl, onChange) {
  const socket = io(serverUrl, { autoConnect: false });
  const clientId = Math.random().toString(36).slice(2) + Date.now().toString(36);
  let state = initialState;
  let session = null; // { meetingId, name } while in (or entering) a meeting
  let pc = null;
  let iceServers = [];
  let tracks = { audio: null, video: null };
  let queue = Promise.resolve(); // handle signalling messages one at a time

  const set = (patch) => { state = { ...state, ...patch }; onChange(state); };
  const setError = (code, message) => set({ error: { code, message } });

  async function request(event, payload) {
    if (!socket.connected) socket.connect();
    try { return await socket.timeout(8000).emitWithAck(event, payload); }
    catch { return { ok: false, error: { code: 'SERVER_UNREACHABLE', message: 'Cannot reach the server' } }; }
  }

  // ---------- local media ----------
  async function capture(kind) {
    try {
      if (!navigator.mediaDevices) throw new Error('Camera and microphone need HTTPS or localhost');
      const stream = await navigator.mediaDevices.getUserMedia({ [kind]: true });
      return stream.getTracks()[0];
    } catch (err) {
      const device = kind === 'audio' ? 'Microphone' : 'Camera';
      const reason = err.name === 'NotAllowedError' ? 'permission was denied'
        : err.name === 'NotFoundError' ? 'was not found' : `is unavailable (${err.message})`;
      setError(`${kind.toUpperCase()}_UNAVAILABLE`, `${device} ${reason}`);
      return null;
    }
  }

  function publishLocal() {
    const live = Object.values(tracks).filter(Boolean);
    set({
      localStream: new MediaStream(live),
      media: { audio: !!tracks.audio?.enabled, video: !!tracks.video },
    });
    if (socket.connected) socket.emit('media-state', state.media);
  }

  function stopLocalMedia() {
    Object.values(tracks).forEach((t) => t?.stop());
    tracks = { audio: null, video: null };
  }

  // ---------- peer connection ----------
  function closePeer() {
    if (!pc) return;
    pc.onicecandidate = pc.ontrack = pc.onconnectionstatechange = null;
    pc.close();
    pc = null;
  }

  function newPeer() {
    closePeer();
    const conn = new RTCPeerConnection({ iceServers });
    const remote = new MediaStream();
    conn.onicecandidate = ({ candidate }) => candidate && socket.emit('ice-candidate', { candidate });
    conn.ontrack = ({ track }) => {
      remote.addTrack(track);
      set({ remoteStream: new MediaStream(remote.getTracks()) });
    };
    conn.onconnectionstatechange = () => {
      const s = conn.connectionState;
      if (s === 'connected') set({ status: 'connected', error: null });
      if (s === 'disconnected') set({ status: 'reconnecting' });
      if (s === 'failed') {
        set({ status: 'reconnecting' });
        setError('CONNECTION_FAILED', 'Connection failed, retrying. A TURN server may be needed.');
        if (conn.isOfferer) sendOffer(true);
      }
    };
    pc = conn;
    return conn;
  }

  async function sendOffer(iceRestart = false) {
    try {
      await pc.setLocalDescription(await pc.createOffer({ iceRestart }));
      socket.emit('offer', { description: pc.localDescription });
    } catch (err) { setError('NEGOTIATION_FAILED', err.message); }
  }

  const signal = (event, handler) =>
    socket.on(event, (data) => {
      queue = queue
        .then(() => (session && data.from === state.peer?.id ? handler(data) : null))
        .catch((err) => setError('NEGOTIATION_FAILED', err.message));
    });

  // The person already in the room creates the offer
  socket.on('participant-joined', ({ participant }) => {
    if (!session) return;
    set({ peer: participant, status: 'connecting', remoteStream: null });
    const conn = newPeer();
    conn.isOfferer = true;
    // Always negotiate both kinds, so a camera can be switched on later without renegotiating
    for (const kind of ['audio', 'video']) conn.addTransceiver(tracks[kind] || kind, { direction: 'sendrecv' });
    sendOffer();
  });

  signal('offer', async ({ description }) => {
    const conn = description && pc && !pc.isOfferer ? pc : newPeer(); // reuse on ICE restart
    await conn.setRemoteDescription(description);
    for (const t of conn.getTransceivers()) {
      t.direction = 'sendrecv';
      await t.sender.replaceTrack(tracks[t.receiver.track.kind]);
    }
    await conn.setLocalDescription(await conn.createAnswer());
    socket.emit('answer', { description: conn.localDescription });
  });
  signal('answer', ({ description }) => pc?.setRemoteDescription(description));
  signal('ice-candidate', ({ candidate }) => pc?.addIceCandidate(candidate));

  socket.on('media-state', ({ from, audio, video }) => {
    if (state.peer?.id === from) set({ peer: { ...state.peer, media: { audio, video } } });
  });
  socket.on('chat-message', (message) => session && set({ messages: [...state.messages, message] }));
  socket.on('participant-left', ({ participantId }) => {
    if (participantId !== state.peer?.id) return;
    closePeer();
    set({ peer: null, remoteStream: null, status: 'waiting' });
  });

  // ---------- server connection ----------
  async function enterRoom() {
    const current = session;
    const res = await request('join-meeting', { ...current, clientId, media: state.media });
    if (session !== current) return;
    if (!res.ok) {
      leave();
      return set({ error: res.error });
    }
    iceServers = res.iceServers;
    set({ peer: res.peer, status: res.peer ? 'connecting' : 'waiting' });
  }

  socket.on('disconnect', () => {
    if (!session) return;
    closePeer();
    set({ status: 'reconnecting', peer: null, remoteStream: null });
  });
  socket.io.on('reconnect', () => session && enterRoom());

  // ---------- public actions ----------
  async function createMeeting() {
    const res = await request('create-meeting', {});
    if (!res.ok) { set({ error: res.error }); return null; }
    return res.meetingId;
  }

  async function join(meetingId, { name, audio = true, video = true } = {}) {
    if (session) return;
    const current = (session = { meetingId, name });
    set({ ...initialState, status: 'joining', meetingId });
    // Asked separately: refusing the camera must not also lose the microphone
    for (const [kind, wanted] of [['audio', audio], ['video', video]]) {
      if (!wanted) continue;
      const track = await capture(kind);
      if (session !== current) return track?.stop(); // user left during the prompt
      tracks[kind] = track;
    }
    publishLocal();
    await enterRoom();
  }

  async function toggle(kind) {
    const current = session;
    if (!current) return;
    if (kind === 'audio' && tracks.audio) {
      tracks.audio.enabled = !tracks.audio.enabled; // mute / unmute
    } else if (tracks[kind]) {
      tracks[kind].stop(); // turns the camera light off
      tracks[kind] = null;
    } else {
      const track = await capture(kind);
      if (!track) return;
      if (session !== current || tracks[kind]) return track.stop();
      tracks[kind] = track;
    }
    const t = pc?.getTransceivers().find((x) => x.receiver.track.kind === kind);
    await t?.sender.replaceTrack(tracks[kind]);
    publishLocal();
  }

  async function sendMessage(text) {
    const res = await request('chat-message', { text });
    if (res.ok) set({ messages: [...state.messages, res.message] });
    else set({ error: res.error });
    return res.ok;
  }

  function leave() {
    if (!session) return;
    session = null;
    if (socket.connected) socket.emit('leave-meeting', {});
    closePeer();
    stopLocalMedia();
    set(initialState);
  }

  return {
    createMeeting, join, leave, sendMessage,
    toggleAudio: () => toggle('audio'),
    toggleVideo: () => toggle('video'),
    destroy: () => { leave(); socket.disconnect(); },
  };
}

export { initialState };
