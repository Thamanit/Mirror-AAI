import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';

export type PlayerAnimation = 'idle' | 'walk' | 'run';

export interface PlayerTransform {
  position: [number, number, number];
  rotationY: number;
  animation: PlayerAnimation;
  timestamp: number;
}

export interface PlayerJoinPayload {
  roomId: string;
  name: string;
  color: string;
  transform: PlayerTransform;
}

export interface PlayerUpdatePayload {
  socketId: string;
  transform: PlayerTransform;
}

export interface PlayerLeftPayload {
  socketId: string;
}

export interface RemotePlayerState {
  socketId: string;
  name: string;
  color: string;
  transform: PlayerTransform;
  lastUpdated: number;
}

export interface LocalPlayerState {
  socketId: string;
  name: string;
  color: string;
  transform: PlayerTransform;
}

export interface SocketClientToServerEvents {
  'player:join': (payload: PlayerJoinPayload) => void;
  'player:update': (payload: PlayerUpdatePayload) => void;
  'player:leave': () => void;
  // room / item events
  'room:join': (roomId: string) => void;
  'room:item:add': (payload: { roomId: string; item: any }) => void;
  'room:item:update': (payload: { roomId: string; item: any }) => void;
  'room:item:remove': (payload: { roomId: string; itemId: string }) => void;
}

export interface SocketServerToClientEvents {
  'player:list': (players: RemotePlayerState[]) => void;
  'player:joined': (player: RemotePlayerState) => void;
  'player:update': (payload: PlayerUpdatePayload) => void;
  'player:left': (payload: PlayerLeftPayload) => void;
  // room / item events
  'room:item:added': (item: any) => void;
  'room:item:updated': (item: any) => void;
  'room:item:removed': (payload: { itemId: string }) => void;
}

export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:4001';

let sharedSocket: Socket<SocketServerToClientEvents, SocketClientToServerEvents> | null = null;

export function createSocket() {
  return io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    autoConnect: false,
    forceNew: true,
  }) as Socket<SocketServerToClientEvents, SocketClientToServerEvents>;
}

export function getSharedSocket() {
  if (!sharedSocket) {
    sharedSocket = createSocket();
  }
  return sharedSocket;
}
