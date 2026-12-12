const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

let waitingQueue = []; // 대기 중인 socket.id 목록
const rooms = new Map(); // socket.id -> roomId

function leaveCurrentRoom(socket) {
  const roomId = rooms.get(socket.id);
  if (roomId) {
    socket.to(roomId).emit('partner_left');
    socket.leave(roomId);
    rooms.delete(socket.id);
  }
  waitingQueue = waitingQueue.filter((id) => id !== socket.id);
}

function tryMatch(socket) {
  leaveCurrentRoom(socket);

  // 대기열에서 나 말고 가장 먼저 기다리고 있는 사람 찾기
  while (waitingQueue.length > 0) {
    const partnerId = waitingQueue.shift();
    if (partnerId === socket.id) continue;

    const partnerSocket = io.sockets.sockets.get(partnerId);
    if (!partnerSocket) continue;

    const roomId = `room_${socket.id}_${partnerId}_${Date.now()}`;
    socket.join(roomId);
    partnerSocket.join(roomId);
    rooms.set(socket.id, roomId);
    rooms.set(partnerId, roomId);

    socket.emit('matched');
    partnerSocket.emit('matched');
    return;
  }

  // 매칭할 상대가 없으면 대기열에 등록
  waitingQueue.push(socket.id);
  socket.emit('waiting');
}

io.on('connection', (socket) => {
  io.emit('online_count', io.engine.clientsCount);

  // 페이지 접속 시 바로 매칭 시도
  tryMatch(socket);

  // '다음 상대' 버튼 클릭 시 재매칭
  socket.on('next_match', () => {
    tryMatch(socket);
  });

  socket.on('send_message', (text) => {
    const roomId = rooms.get(socket.id);
    if (!roomId || typeof text !== 'string') return;
    const trimmed = text.trim().slice(0, 300);
    if (!trimmed) return;
    socket.to(roomId).emit('receive_message', trimmed);
  });

  socket.on('leave_chat', () => {
    leaveCurrentRoom(socket);
  });

  socket.on('disconnect', () => {
    leaveCurrentRoom(socket);
    io.emit('online_count', io.engine.clientsCount);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});