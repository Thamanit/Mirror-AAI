import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSocket, getSharedSocket } from '@/modules/multiplayer/services/multiplayer.service';
import type {
  LocalPlayerState,
  PlayerJoinPayload,
  PlayerLeftPayload,
  PlayerTransform,
  PlayerUpdatePayload,
  RemotePlayerState,
} from '@/modules/multiplayer/services/multiplayer.service';

export interface UseMultiplayerOptions {
  roomId: string;
  name: string;
  color: string;
}

export interface UseMultiplayerReturn {
  connect: (initialTransform: PlayerTransform) => void;
  disconnect: () => void;
  localPlayer: LocalPlayerState | null;
  remotePlayers: RemotePlayerState[];
  getTransformRef: (socketId: string) => React.MutableRefObject<PlayerTransform> | undefined;
  sendTransform: (transform: PlayerTransform) => void;
}

export function useMultiplayer({ roomId, name, color }: UseMultiplayerOptions): UseMultiplayerReturn {
  const socketRef = useRef<ReturnType<typeof createSocket> | null>(null);
  const [connected, setConnected] = useState(false);
  const [localPlayer, setLocalPlayer] = useState<LocalPlayerState | null>(null);
  const remotePlayersRef = useRef(new Map<string, RemotePlayerState>());
  const remotePlayerRefs = useRef(new Map<string, React.MutableRefObject<PlayerTransform>>());
  const [remotePlayersSnapshot, setRemotePlayersSnapshot] = useState<RemotePlayerState[]>([]);
  const latestTransformRef = useRef<PlayerTransform | null>(null);
  const pendingInitialTransformRef = useRef<PlayerTransform | null>(null);
  const shouldSendRef = useRef(false);

  const createRemoteTransformRef = useCallback((payload: PlayerTransform) => {
    return { current: payload } as React.MutableRefObject<PlayerTransform>;
  }, []);

  const refreshRemotePlayersSnapshot = useCallback(() => {
    setRemotePlayersSnapshot(Array.from(remotePlayersRef.current.values()));
  }, []);

  const getTransformRef = useCallback((socketId: string) => {
    return remotePlayerRefs.current.get(socketId);
  }, []);

  const addRemotePlayer = useCallback((player: RemotePlayerState) => {
    const existing = remotePlayersRef.current.get(player.socketId);
    if (!existing) {
      remotePlayersRef.current.set(player.socketId, player);
      remotePlayerRefs.current.set(player.socketId, createRemoteTransformRef(player.transform));
      refreshRemotePlayersSnapshot();
      return;
    }

    existing.name = player.name;
    existing.color = player.color;
    existing.transform = player.transform;
    existing.lastUpdated = player.lastUpdated;
    remotePlayersRef.current.set(player.socketId, existing);

    const ref = remotePlayerRefs.current.get(player.socketId);
    if (ref) {
      ref.current = player.transform;
    }
  }, [createRemoteTransformRef, refreshRemotePlayersSnapshot]);

  const removeRemotePlayer = useCallback((socketId: string) => {
    if (remotePlayersRef.current.delete(socketId)) {
      remotePlayerRefs.current.delete(socketId);
      refreshRemotePlayersSnapshot();
    }
  }, [refreshRemotePlayersSnapshot]);

  const updateRemotePlayerTransform = useCallback((socketId: string, transform: PlayerTransform) => {
    const existing = remotePlayersRef.current.get(socketId);
    if (!existing) return;
    existing.transform = transform;
    existing.lastUpdated = Date.now();
    remotePlayersRef.current.set(socketId, existing);

    const ref = remotePlayerRefs.current.get(socketId);
    if (ref) {
      ref.current = transform;
    }
  }, []);

  const connect = useCallback((initialTransform: PlayerTransform) => {
    if (socketRef.current?.connected) {
      return;
    }

    const socket = socketRef.current ?? getSharedSocket();
    socketRef.current = socket;
    pendingInitialTransformRef.current = initialTransform;

    const handleConnect = () => {
      const payload: PlayerJoinPayload = {
        roomId,
        name,
        color,
        transform: initialTransform,
      };

      socket.emit('room:join', roomId);
      socket.emit('player:join', payload);
      setConnected(true);

      const socketId = socket.id ?? '';
      setLocalPlayer({
        socketId,
        name,
        color,
        transform: initialTransform,
      });
    };

    const handleList = (players: RemotePlayerState[]) => {
      console.debug('[multiplayer] player:list', players.map((p) => p.name));
      players.forEach((player: RemotePlayerState) => addRemotePlayer(player));
    };

    const handleJoined = (player: RemotePlayerState) => {
      console.debug('[multiplayer] player:joined', player.name, player.socketId);
      addRemotePlayer(player);
    };

    const handleUpdate = ({ socketId, transform }: PlayerUpdatePayload) => {
      updateRemotePlayerTransform(socketId, transform);
    };

    const handleLeft = ({ socketId }: PlayerLeftPayload) => {
      removeRemotePlayer(socketId);
    };

    const handleDisconnect = () => {
      setConnected(false);
      setLocalPlayer(null);
      remotePlayersRef.current.clear();
      remotePlayerRefs.current.clear();
      setRemotePlayersSnapshot([]);
    };

    const handleConnectError = (error: any) => {
      console.error('[multiplayer] connect_error', error);
    };

    socket.on('connect', handleConnect);
    socket.on('player:list', handleList);
    socket.on('player:joined', handleJoined);
    socket.on('player:update', handleUpdate);
    socket.on('player:left', handleLeft);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);

    socket.connect();
  }, [addRemotePlayer, color, name, removeRemotePlayer, roomId, updateRemotePlayerTransform]);

  const disconnect = useCallback(() => {
    const socket = socketRef.current;
    if (!socket) return;
    if (socket.connected) {
      socket.emit('player:leave');
    }
    socket.off('connect');
    socket.off('player:list');
    socket.off('player:joined');
    socket.off('player:update');
    socket.off('player:left');
    socket.off('disconnect');
    socket.off('connect_error');
    socket.disconnect();
    setConnected(false);
    setLocalPlayer(null);
    socketRef.current = null;
    remotePlayersRef.current.clear();
    remotePlayerRefs.current.clear();
    setRemotePlayersSnapshot([]);
  }, []);

  const sendTransform = useCallback((transform: PlayerTransform) => {
    latestTransformRef.current = transform;
    shouldSendRef.current = true;
    if (localPlayer) {
      setLocalPlayer((current) => current ? { ...current, transform } : current);
    }
  }, [localPlayer]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (!shouldSendRef.current || !socketRef.current?.connected) {
        return;
      }
      const next = latestTransformRef.current;
      if (!next) return;
      socketRef.current.emit('player:update', {
        socketId: socketRef.current.id,
        transform: next,
      } as PlayerUpdatePayload);
      shouldSendRef.current = false;
    }, 50);

    return () => window.clearInterval(interval);
  }, []);

  const remotePlayers = useMemo(() => remotePlayersSnapshot, [remotePlayersSnapshot]);

  return {
    connect,
    disconnect,
    localPlayer,
    remotePlayers,
    getTransformRef,
    sendTransform,
  };
}
