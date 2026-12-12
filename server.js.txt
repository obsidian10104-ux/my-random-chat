const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

let waitingQueue = []; // { id, nickname, tags }
const rooms = new Map(); // socket.id -> roomId

function findMatch(user) {
  // 1순위: 관심사 태그가 1개라도 겹치는 대기자 찾기
  let matchIndex = waitingQueue.findIndex(
    (other) =>
      other.id !== user.id &&
      user.tags.length > 0 &&
      other.tags.some((t) => user.tags.includes(t))
  );

  // 2순위: 겹치는 태그가 없으면 아무 대기자나 매칭 (태그 둘 다 안 적은 경우 포함)
  if (matchIndex === -1 && user.tags.length === 0) {
    matchIndex = waitingQueue.findIndex(
      (other) => other.id !== user.id && other.tags.length === 0
    );
  }

  if (matchIndex !== -1) {
    return waitingQueue.splice(matchIndex, 1)[0];
  }
  return null;
}

function leaveCurrentRoom(socket) {
  const roomId = rooms.get(socket.id);
  if (roomId) {
    socket.to(roomId).emit('partner_left');
    socket.leave(roomId);
    rooms.delete(socket.id);
  }
  waitingQueue = waitingQueue.filter((u) => u.id !== socket.id);
}

io.on('connection', (socket) => {
  io.emit('online_count', io.engine.clientsCount);

  socket.on('join_queue', ({ nickname, tags }) => {
    leaveCurrentRoom(socket);
    const cleanNick = (nickname || '익명').trim().slice(0, 12) || '익명';
    const cleanTags = Array.isArray(tags)
      ? tags.map((t) => t.trim().replace(/^#/, '').slice(0, 15)).filter(Boolean).slice(0, 3)
      : [];

    const currentUser = { id: socket.id, nickname: cleanNick, tags: cleanTags };
    const partner = findMatch(currentUser);

    if (partner) {
      const partnerSocket = io.sockets.sockets.get(partner.id);
      if (!partnerSocket) {
        waitingQueue.push(currentUser);
        socket.emit('waiting');
        return;
      }
      const roomId = `room_${socket.id}_${partner.id}`;
      socket.join(roomId);
      partnerSocket.join(roomId);
      rooms.set(socket.id, roomId);
      rooms.set(partner.id, roomId);

      const commonTags = cleanTags.filter((t) => partner.tags.includes(t));

      socket.emit('matched', {
        partnerNick: partner.nickname,
        partnerTags: partner.tags,
        commonTags,
      });
      partnerSocket.emit('matched', {
        partnerNick: currentUser.nickname,
        partnerTags: currentUser.tags,
        commonTags,
      });
    } else {
      waitingQueue.push(currentUser);
      socket.emit('waiting');
    }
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