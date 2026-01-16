import { io, Socket } from 'socket.io-client';
import { SocketMessage } from '@/types';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4040';

export function createSocketConnection(userId: string): Socket {
  const socket = io(SOCKET_URL, {
    extraHeaders: {
      userid: userId,
    },
  });

  return socket;
}

export function setupSocketListeners(
  socket: Socket,
  onNewMessage: (message: SocketMessage) => void
) {
  socket.on('new_message', onNewMessage);
  
  socket.on('connect', () => {
    console.log('Socket connected');
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
}

