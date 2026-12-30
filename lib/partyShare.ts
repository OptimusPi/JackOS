import PartySocket from 'partysocket';

/** Streams finds from the local JackOS search into a seedfinder Search Party room (Cloudflare DO). */
const HOST = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_PARTY_HOST || 'seedfinder-app.optimuspi.workers.dev';

let socket: PartySocket | null = null;
let currentRoom = '';

export function cleanRoomName(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
}

export function partyRoomUrl(room: string): string {
  return `https://${HOST}/app?room=${encodeURIComponent(cleanRoomName(room))}`;
}

export function connectParty(room: string, name = 'jackos'): boolean {
  const clean = cleanRoomName(room);
  if (!clean) return false;
  if (socket && currentRoom === clean) return true;
  disconnectParty();
  const local = HOST.startsWith('localhost') || HOST.startsWith('127.0.0.1');
  socket = new PartySocket({ host: HOST, room: clean, party: 'search-party', protocol: local ? 'ws' : 'wss', query: { name } });
  currentRoom = clean;
  socket.addEventListener('open', () => socket?.send(JSON.stringify({ type: 'hello', name })));
  return true;
}

export function shareFind(seed: string, score: number): void {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  socket.send(JSON.stringify({ type: 'find', seed, score, workerId: 'jackos' }));
}

export function disconnectParty(): void {
  socket?.close();
  socket = null;
  currentRoom = '';
}
