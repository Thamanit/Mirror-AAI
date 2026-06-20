import { createServer } from 'http';
import { Server } from 'socket.io';
import type {
  PlayerJoinPayload,
  PlayerLeftPayload,
  PlayerTransform,
  PlayerUpdatePayload,
  RemotePlayerState,
  SocketClientToServerEvents,
  SocketServerToClientEvents,
} from '../src/modules/multiplayer/services/multiplayer.service';

const PORT = process.env.SOCKET_PORT ? Number(process.env.SOCKET_PORT) : 4001;

interface ServerPlayer extends RemotePlayerState {
  roomId: string;
  connectedAt: number;
}

const httpServer = createServer();
const io = new Server<SocketClientToServerEvents, SocketServerToClientEvents>(httpServer, {
  cors: {
    origin: process.env.SOCKET_CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
  },
  maxHttpBufferSize: 1e6,
});

const players = new Map<string, ServerPlayer>();

function createRemotePlayer(player: ServerPlayer): RemotePlayerState {
  return {
    socketId: player.socketId,
    name: player.name,
    color: player.color,
    transform: player.transform,
    lastUpdated: player.connectedAt,
  };
}

io.on('connection', (socket) => {
  console.log('[socket] connection', socket.id);

  socket.on('room:join', (roomId: string) => {
    socket.join(roomId);
    console.log(`[socket] socket ${socket.id} joined room ${roomId}`);
  });

  // Broadcast when an owner adds/updates/removes an item in a room
  socket.on('room:item:add', (payload: { roomId: string; item: any }) => {
    const { roomId, item } = payload;
    io.to(roomId).emit('room:item:added', item);
    console.log(`[socket] item added in room=${roomId} by ${socket.id} id=${item?.id}`);
  });

  socket.on('room:item:update', (payload: { roomId: string; item: any }) => {
    const { roomId, item } = payload;
    io.to(roomId).emit('room:item:updated', item);
    console.log(`[socket] item updated in room=${roomId} by ${socket.id} id=${item?.id}`);
  });

  socket.on('room:item:remove', (payload: { roomId: string; itemId: string }) => {
    const { roomId, itemId } = payload;
    io.to(roomId).emit('room:item:removed', { itemId });
    console.log(`[socket] item removed in room=${roomId} by ${socket.id} id=${itemId}`);
  });

  socket.on('player:join', (payload) => {
    const { roomId, name, color, transform } = payload;
    const remotePlayer: ServerPlayer = {
      socketId: socket.id,
      roomId,
      name,
      color,
      transform,
      lastUpdated: Date.now(),
      connectedAt: Date.now(),
    };

    players.set(socket.id, remotePlayer);
    socket.join(roomId);

    const existingPlayers = Array.from(players.values())
      .filter((player) => player.roomId === roomId && player.socketId !== socket.id)
      .map(createRemotePlayer);

    socket.emit('player:list', existingPlayers);
    socket.to(roomId).emit('player:joined', createRemotePlayer(remotePlayer));

    console.log(`[socket] player joined room=${roomId} id=${socket.id} name=${name}`);
  });

  socket.on('player:update', (payload) => {
    const existing = players.get(socket.id);
    if (!existing) return;

    existing.transform = payload.transform;
    existing.lastUpdated = Date.now();
    players.set(socket.id, existing);

    socket.to(existing.roomId).emit('player:update', {
      socketId: socket.id,
      transform: payload.transform,
    });
  });

  socket.on('player:leave', () => {
    const existing = players.get(socket.id);
    if (!existing) return;

    players.delete(socket.id);
    socket.to(existing.roomId).emit('player:left', { socketId: socket.id });
    console.log(`[socket] player left room=${existing.roomId} id=${socket.id}`);
  });

  socket.on('disconnect', () => {
    const existing = players.get(socket.id);
    if (!existing) return;

    players.delete(socket.id);
    socket.to(existing.roomId).emit('player:left', { socketId: socket.id });
    console.log(`[socket] player disconnected id=${socket.id} room=${existing.roomId}`);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Socket.IO server is running on http://localhost:${PORT}`);
});
