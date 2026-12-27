import { createServer } from 'node:http';
import { randomBytes, randomUUID } from 'node:crypto';
import { Server } from 'socket.io';

const PORT = process.env.PORT || 4000;
const ORIGINS = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:3000').split(',');
const EMPTY_TTL = 30 * 60 * 1000; // empty meetings survive this long so people can rejoin

// STUN finds your public address; TURN relays media when a direct path is blocked.
const iceServers = [{ urls: 'stun:stun.l.google.com:19302' }];
if (process.env.TURN_URL) {
  iceServers.push({
    urls: process.env.TURN_URL.split(','),
    username: process.env.TURN_USERNAME,
    credential: process.env.TURN_CREDENTIAL,
  });
}

const http = createServer((req, res) => res.end('Signalling server running'));
const io = new Server(http, { cors: { origin: ORIGINS }, maxHttpBufferSize: 1e5 });
const meetings = new Map(); // meetingId -> { members: Map<socketId, member>, timer }

const fail = (code, message) => ({ ok: false, error: { code, message } });
const publicInfo = ({ id, name, media }) => ({ id, name, media });
const cleanMedia = (m) => ({ audio: !!m?.audio, video: !!m?.video });

function expireIfEmpty(meetingId) {
  const meeting = meetings.get(meetingId);
  if (!meeting || meeting.members.size) return;
  clearTimeout(meeting.timer);
  meeting.timer = setTimeout(() => meetings.delete(meetingId), EMPTY_TTL);
}

function leave(socket, reason) {
  const { meetingId } = socket.data;
  const meeting = meetings.get(meetingId);
  socket.data.meetingId = null;
  if (!meeting?.members.delete(socket.id)) return;
  socket.leave(meetingId);
  socket.to(meetingId).emit('participant-left', { participantId: socket.id, reason });
  expireIfEmpty(meetingId);
}

io.on('connection', (socket) => {
  const on = (event, handler) =>
    socket.on(event, (payload, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      try { handler(payload || {}, reply); }
      catch (err) { console.error(event, err); reply(fail('SERVER_ERROR', 'Something went wrong')); }
    });

  on('create-meeting', (_, reply) => {
    const meetingId = randomBytes(9).toString('base64url'); // hard to guess
    meetings.set(meetingId, { members: new Map() });
    expireIfEmpty(meetingId);
    reply({ ok: true, meetingId });
  });

  on('join-meeting', ({ meetingId, name, media, clientId }, reply) => {
    const meeting = meetings.get(meetingId);
    if (!meeting) return reply(fail('NOT_FOUND', 'Meeting does not exist or has expired'));
    if (socket.data.meetingId) return reply(fail('ALREADY_JOINED', 'Leave the current meeting first'));

    // Same browser tab reconnecting before the server noticed the old socket dropped
    for (const [oldId, m] of meeting.members) {
      if (clientId && m.clientId === clientId) {
        const old = io.sockets.sockets.get(oldId);
        if (old) leave(old, 'replaced');
      }
    }
    if (meeting.members.size >= 2) return reply(fail('MEETING_FULL', 'This meeting already has two people'));

    const me = {
      id: socket.id, clientId, media: cleanMedia(media),
      name: String(name || 'Guest').trim().slice(0, 40) || 'Guest',
    };
    const peer = [...meeting.members.values()][0];
    clearTimeout(meeting.timer);
    meeting.members.set(socket.id, me);
    socket.data.meetingId = meetingId;
    socket.join(meetingId);
    socket.to(meetingId).emit('participant-joined', { participant: publicInfo(me) });
    reply({ ok: true, selfId: socket.id, peer: peer ? publicInfo(peer) : null, iceServers });
  });

  // WebRTC negotiation: relayed only to the other person in the same meeting
  for (const [event, key] of [['offer', 'description'], ['answer', 'description'], ['ice-candidate', 'candidate']]) {
    on(event, (payload) => {
      const { meetingId } = socket.data;
      if (meetingId && payload[key]) socket.to(meetingId).emit(event, { from: socket.id, [key]: payload[key] });
    });
  }

  on('media-state', (payload) => {
    const me = meetings.get(socket.data.meetingId)?.members.get(socket.id);
    if (!me) return;
    me.media = cleanMedia(payload);
    socket.to(socket.data.meetingId).emit('media-state', { from: socket.id, ...me.media });
  });

  on('chat-message', ({ text }, reply) => {
    const me = meetings.get(socket.data.meetingId)?.members.get(socket.id);
    if (!me) return reply(fail('NOT_IN_MEETING', 'Join a meeting first'));
    const clean = typeof text === 'string' ? text.trim().slice(0, 1000) : '';
    if (!clean) return reply(fail('EMPTY_MESSAGE', 'Message is empty'));
    const message = { id: randomUUID(), from: socket.id, name: me.name, text: clean, sentAt: new Date().toISOString() };
    socket.to(socket.data.meetingId).emit('chat-message', message);
    reply({ ok: true, message });
  });

  on('leave-meeting', (_, reply) => { leave(socket, 'left'); reply({ ok: true }); });
  socket.on('disconnect', () => leave(socket, 'disconnected'));
});

http.listen(PORT, () => console.log(`Signalling server on port ${PORT}`));
