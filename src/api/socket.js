// One shared Socket.IO connection for the whole app (chat + unread badges).
// Usage:
//   const socket = getSocket();            // connects with the current token
//   socket.on('message:new', handler);     // remember to socket.off(...) in cleanup
//   socket.emit('message:send', { conversationId, text }, (ack) => ...);
import { io } from 'socket.io-client';
import { store } from '../store';
import { API_URL } from './client';

let socket = null;
let socketToken = null;

export const getSocket = () => {
  const { token } = store.getState().auth;
  if (socket && socketToken === token) return socket;
  if (socket) socket.disconnect();
  socketToken = token;
  socket = io(API_URL, { auth: { token }, transports: ['websocket', 'polling'] });
  return socket;
};

export const closeSocket = () => {
  if (socket) socket.disconnect();
  socket = null;
  socketToken = null;
};
