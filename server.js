const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

const MATCH_PHRASES = [
  '대.폭.살.신 다이너마이트가 데쿠와 나란히 순찰을 도는 중...',
  '데쿠가 다친 대.폭.살.신 다이너마이트의 상처를 치료해 주는 중...',
  '대.폭.살.신 다이너마이트와 데쿠가 빌런을 제압하고 몰래 눈을 맞추는 중...',
  '대.폭.살.신 다이너마이트가 데쿠의 머리를 거칠게 쓰다듬는 중...',
  '대.폭.살.신 다이너마이트와 데쿠가 야간 순찰 후 옥상에서 야경을 보는 중...',
  '데쿠가 대.폭.살.신 다이너마이트에게 달려가 품에 안기는 중...',
  '대.폭.살.신 다이너마이트와 데쿠가 작전 회의를 핑계로 붙어 앉아 있는 중...',
  '대.폭.살.신 다이너마이트와 데쿠가 임무를 마치고 같이 퇴근하는 중...',
  '대.폭.살.신 다이너마이트가 투덜거리면서도 데쿠의 손을 꽉 잡는 중...',
  '대.폭.살.신 다이너마이트와 데쿠가 오늘 밤엔 어떤 데이트를 할까...',
  '바쿠고 카츠키가 미도리야 이즈쿠를 위해 직접 매운 카레를 끓이는 중...',
  '미도리야 이즈쿠가 잠든 바쿠고 카츠키의 얼굴을 빤히 쳐다보는 중...',
  '바쿠고 카츠키와 미도리야 이즈쿠가 한 우산을 쓰고 나란히 걷는 중...',
  '바쿠고 카츠키가 미도리야 이즈쿠의 목에 자신의 목도리를 둘러주는 중...',
  '바쿠고 카츠키와 미도리야 이즈쿠가 거실 소파에 기대어 영화를 보는 중...',
  '미도리야 이즈쿠가 바쿠고 카츠키의 손을 깍지 끼고 놔주지 않는 중...',
  '바쿠고 카츠키와 미도리야 이즈쿠가 길거리에서 붕어빵을 나눠 먹는 중...',
  '바쿠고 카츠키가 투덜거리며 미도리야 이즈쿠의 헝클어진 머리를 정리해 주는 중...',
  '바쿠고 카츠키와 미도리야 이즈쿠가 서로의 생일 선물을 고르며 설레는 중...',
  '바쿠고 카츠키와 미도리야 이즈쿠가 주말에 어디로 놀러 갈지 고민하는 중...',
  '바쿠고가 미도리야의 볼을 살짝 꼬집으며 장난치는 중...',
  '미도리야가 바쿠고의 어깨에 기대어 꾸벅꾸벅 조는 중...',
  '바쿠고와 미도리야가 편의점 앞에서 아이스크림을 먹으며 수다 떠는 중...',
  '바쿠고가 미도리야에게 겉옷을 툭 던져주며 챙겨주는 중...',
  '바쿠고와 미도리야가 서로 이어폰을 한쪽씩 나눠 끼고 음악을 듣는 중...',
  '미도리야가 바쿠고의 눈치를 살피다 몰래 뽀뽀하는 중...',
  '바쿠고와 미도리야가 아침부터 주방에서 나란히 양치하는 중...',
  '바쿠고가 미도리야의 손을 자기 주머니 속에 쏙 넣어주는 중...',
  '바쿠고와 미도리야가 사소한 걸로 티격태격하다가 결국 같이 웃는 중...',
  '바쿠고와 미도리야가 지금 단둘이 방 안에서 뭘 하고 있을까...',
  '카츠키가 이즈쿠의 이마에 다정하게 입을 맞추는 중...',
  '이즈쿠가 카츠키의 품에 파고들어 심장 소리를 듣는 중...',
  '카츠키와 이즈쿠가 침대 위에서 이불을 뒤집어쓰고 속닥거리는 중...',
  '카츠키가 이즈쿠의 젖은 머리카락을 수건으로 닦아주는 중...',
  '카츠키와 이즈쿠가 노을 지는 강변을 말없이 손잡고 걷는 중...',
  '이즈쿠가 카츠키의 손등에 입을 맞추며 애정을 표현하는 중...',
  '카츠키와 이즈쿠가 서로의 눈을 바라보며 조용히 미소 짓는 중...',
  '카츠키가 이즈쿠를 뒤에서 끌어안고 턱을 어깨에 기댄 채 쉬는 중...',
  '카츠키와 이즈쿠가 둘만의 기념일을 맞아 촛불을 켜는 중...',
  '카츠키와 이즈쿠가 오늘 밤 서로에게 어떤 진심을 고백할까...',
  '대.폭.살.신 다이너마이트가 데쿠의 허리를 한 팔로 감싸 안고 귓가에 낮게 속삭이는 중...',
  '데쿠가 대.폭.살.신 다이너마이트의 붉어진 귓볼에 살짝 입을 맞추는 중...',
  '대.폭.살.신 다이너마이트와 데쿠가 아무도 없는 골목에서 숨을 고르며 입을 맞추는 중...',
  '대.폭.살.신 다이너마이트가 데쿠의 턱을 살짝 들어 올려 진지하게 눈을 맞추는 중...',
  '데쿠가 대.폭.살.신 다이너마이트의 목에 두 팔을 두르고 품 안으로 깊숙이 파고드는 중...',
  '바쿠고 카츠키가 미도리야 이즈쿠의 붉어진 볼을 두 손으로 감싸 쥐고 이마를 맞대는 중...',
  '미도리야 이즈쿠가 바쿠고 카츠키의 무릎 위에 앉아 목덜미에 얼굴을 묻는 중...',
  '바쿠고 카츠키와 미도리야 이즈쿠가 늦은 밤 소파에 겹쳐 누워 서로의 체온을 나누는 중...',
  '바쿠고 카츠키가 미도리야 이즈쿠의 손가락 사이로 깊게 깍지를 끼고 놓아주지 않는 중...',
  '미도리야 이즈쿠가 바쿠고 카츠키의 옷깃을 살짝 잡아당기며 조심스럽게 입술을 포개는 중...',
  '바쿠고가 미도리야를 벽 쪽으로 살짝 밀어 붙이고 장난스럽게 시선을 가두는 중...',
  '미도리야가 바쿠고의 넓은 등에 얼굴을 기대고 허리를 꽉 끌어안는 중...',
  '바쿠고와 미도리야가 한 이불 속에서 서로의 다리를 얽은 채 나른하게 뒹굴거리는 중...',
  '바쿠고가 미도리야의 뒷목을 부드럽게 감싸 쥐고 깊이 입을 맞추는 중...',
  '미도리야가 바쿠고의 가슴팍에 손을 얹고 두근거리는 심장 박동을 느끼는 중...',
  '카츠키가 이즈쿠의 눈가에 내려앉은 속눈썹에 다정하게 입을 맞추는 중...',
  '이즈쿠가 카츠키의 품에 안겨 쇄골 라인을 따라 조심스레 입술을 누르는 중...',
  '카츠키와 이즈쿠가 어두운 방 안에서 서로의 숨소리만 들릴 만큼 바짝 붙어 눕는 중...',
  '카츠키가 이즈쿠의 헝클어진 머리카락을 귀 뒤로 넘겨주며 애틋하게 볼을 쓸어내리는 중...',
  '이즈쿠가 카츠키의 뺨을 어루만지며 사랑스럽다는 듯 눈을 접어 웃어 보이는 중...'
];

function getRandomPhrase() {
  const idx = Math.floor(Math.random() * MATCH_PHRASES.length);
  return MATCH_PHRASES[idx];
}

function cleanTagList(raw) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(
    raw
      .filter((item) => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 30)
  )];
}

function emptySelection() {
  return {
    deku: { viewpoint: [], au: [] },
    bakugo: { viewpoint: [], au: [] }
  };
}

function normalizeSelection(payload) {
  if (!payload || typeof payload !== 'object') {
    return emptySelection();
  }
  const deku = payload.deku && typeof payload.deku === 'object' ? payload.deku : {};
  const bakugo = payload.bakugo && typeof payload.bakugo === 'object' ? payload.bakugo : {};

  return {
    deku: {
      viewpoint: cleanTagList(deku.viewpoint),
      au: cleanTagList(deku.au)
    },
    bakugo: {
      viewpoint: cleanTagList(bakugo.viewpoint),
      au: cleanTagList(bakugo.au)
    }
  };
}

let waitingQueue = [];
const rooms = new Map();
const userSelections = new Map();

function leaveCurrentRoom(socket) {
  const roomId = rooms.get(socket.id);
  if (roomId) {
    socket.to(roomId).emit('partner_stop_typing');
    socket.to(roomId).emit('partner_left');
    socket.leave(roomId);
    rooms.delete(socket.id);
  }
  waitingQueue = waitingQueue.filter((id) => id !== socket.id);
}

function tryMatch(socket) {
  leaveCurrentRoom(socket);

  while (waitingQueue.length > 0) {
    const partnerId = waitingQueue.shift();
    if (!partnerId || partnerId === socket.id) continue;

    const partnerSocket = io.sockets.sockets.get(partnerId);
    if (!partnerSocket || !partnerSocket.connected) continue;

    const roomId = `room_${socket.id}_${partnerId}_${Date.now()}`;
    socket.join(roomId);
    partnerSocket.join(roomId);
    rooms.set(socket.id, roomId);
    rooms.set(partnerId, roomId);

    const phrase = getRandomPhrase();
    const mySelection = userSelections.get(socket.id) || emptySelection();
    const partnerSelection = userSelections.get(partnerId) || emptySelection();

    socket.emit('matched', {
      phrase,
      mySelection,
      partnerSelection
    });
    partnerSocket.emit('matched', {
      phrase,
      mySelection: partnerSelection,
      partnerSelection: mySelection
    });
    return;
  }

  if (!waitingQueue.includes(socket.id)) {
    waitingQueue.push(socket.id);
  }
  socket.emit('waiting');
}

io.on('connection', (socket) => {
  userSelections.set(socket.id, emptySelection());
  io.emit('online_count', io.engine.clientsCount);
  socket.emit('select_hash');

  socket.on('start_match', (selection) => {
    userSelections.set(socket.id, normalizeSelection(selection));
    tryMatch(socket);
  });

  socket.on('next_match', (selection) => {
    if (selection && typeof selection === 'object') {
      userSelections.set(socket.id, normalizeSelection(selection));
    }
    tryMatch(socket);
  });

  socket.on('typing', () => {
    const roomId = rooms.get(socket.id);
    if (roomId) socket.to(roomId).emit('partner_typing');
  });

  socket.on('stop_typing', () => {
    const roomId = rooms.get(socket.id);
    if (roomId) socket.to(roomId).emit('partner_stop_typing');
  });

  socket.on('send_message', (text) => {
    const roomId = rooms.get(socket.id);
    if (!roomId || typeof text !== 'string') return;
    const trimmed = text.trim().slice(0, 300);
    if (!trimmed) return;
    socket.to(roomId).emit('partner_stop_typing');
    socket.to(roomId).emit('receive_message', trimmed);
  });

  socket.on('leave_chat', () => {
    leaveCurrentRoom(socket);
  });

  socket.on('disconnect', () => {
    leaveCurrentRoom(socket);
    userSelections.delete(socket.id);
    io.emit('online_count', io.engine.clientsCount);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});