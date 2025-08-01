// server.js
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

io.on('connection', socket => {

  socket.on('send-text', text => {
    socket.broadcast.emit('receive-text', text);
  });
  socket.on('send-image', (imageData) => {
  socket.broadcast.emit('receive-image', imageData);
});

  socket.on('disconnect', () => {

  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Socket.IO server running on ${PORT}`));
