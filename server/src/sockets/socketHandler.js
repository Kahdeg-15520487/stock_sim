import { Server } from 'socket.io';

let currentUser = null;

export const setupSockets = (io) => {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Auth
    socket.on('auth:login', (data, callback) => {
      if (!data.username) {
        return callback({ error: 'Username required' });
      }
      currentUser = data.username;
      socket.username = currentUser;
      callback({ success: true, username: currentUser });
    });

    // Chat
    socket.on('chat:message', (data, callback) => {
      if (!data.message) {
        return callback({ error: 'Message required' });
      }
      // 15s cooldown check
      if (socket.lastMessageTime) {
        const now = Date.now();
        if (now - socket.lastMessageTime < 15000) {
          return callback({ error: 'Too quick, please wait' });
        }
      }
      socket.lastMessageTime = now;
      
      io.emit('chat:message', {
        username: currentUser,
        message: data.message,
        timestamp: Date.now()
      });
      
      callback({ success: true });
    });

    // Position updates
    socket.on('position:create', (data, callback) => {
      if (!data.x || !data.y || !data.cost) {
        return callback({ error: 'Invalid position data' });
      }
      io.emit('position:created', {
        id: null, // Will be assigned by DB
        x: data.x,
        y: data.y,
        cost: data.cost,
        username: currentUser
      });
      callback({ success: true });
    });

    socket.on('position:close', (data, callback) => {
      io.emit('position:closed', {
        id: data.id,
        x: data.x,
        y: data.y,
        username: currentUser
      });
      callback({ success: true });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      currentUser = null;
    });
  });
};

export const getCurrentUser = () => currentUser;
export const setCurrentUser = (user) => { currentUser = user; };
