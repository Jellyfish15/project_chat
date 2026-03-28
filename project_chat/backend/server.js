// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" } // In production, restrict this!
});

// Mock database for active connections
const activeUsers = new Map(); 

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // 1. User Authenticates and Joins Room
  socket.on('join_chat', ({ userId, conversationId }) => {
    socket.join(conversationId);
    activeUsers.set(userId, socket.id);
    console.log(`User ${userId} joined room ${conversationId}`);
  });

  // 2. Handling Incoming Encrypted Message
  socket.on('send_message', (data) => {
    const { conversationId, senderId, ciphertext, signature } = data;
    
    const messagePayload = {
      id: uuidv4(),
      conversationId,
      senderId,
      content: ciphertext, // E2EE: Server never sees the raw text
      timestamp: new Date().toISOString()
    };

    // Broadcast to everyone in the room except sender
    socket.to(conversationId).emit('receive_message', messagePayload);
    
    // Logic for database persistence would go here
    console.log(`Message relayed in ${conversationId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

server.listen(3000, () => console.log('Chat Server running on port 3000'));