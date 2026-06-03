const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

// rooms: { roomCode: { players: { socketId: playerData } } }
const rooms = {};

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

const SPAWN_POINTS = [
  { x: -8, z: -8 }, { x: 8, z: -8 }, { x: -8, z: 8 }, { x: 8, z: 8 },
  { x: 0, z: -12 }, { x: 0, z: 12 }, { x: -12, z: 0 }, { x: 12, z: 0 }
];

function getSpawnPoint(usedIndices) {
  for (let i = 0; i < SPAWN_POINTS.length; i++) {
    if (!usedIndices.includes(i)) return { ...SPAWN_POINTS[i], y: 0, spawnIndex: i };
  }
  const i = Math.floor(Math.random() * SPAWN_POINTS.length);
  return { ...SPAWN_POINTS[i], y: 0, spawnIndex: i };
}

const PLAYER_COLORS = [
  '#ff4444', '#44aaff', '#44ff88', '#ffaa44',
  '#ff44aa', '#44ffff', '#aaff44', '#aa44ff'
];

io.on('connection', (socket) => {
  console.log('Connected:', socket.id);

  socket.on('createRoom', ({ playerName }) => {
    let code;
    do { code = generateRoomCode(); } while (rooms[code]);

    rooms[code] = { players: {} };
    socket.join(code);
    socket.roomCode = code;

    const usedIndices = [];
    const spawn = getSpawnPoint(usedIndices);
    const colorIndex = Object.keys(rooms[code].players).length % PLAYER_COLORS.length;

    rooms[code].players[socket.id] = {
      id: socket.id,
      name: playerName || 'Player',
      x: spawn.x, y: spawn.y, z: spawn.z,
      rotY: 0, health: 100, kills: 0, deaths: 0,
      color: PLAYER_COLORS[colorIndex],
      spawnIndex: spawn.spawnIndex
    };

    socket.emit('roomCreated', {
      roomCode: code,
      playerId: socket.id,
      players: rooms[code].players,
      yourData: rooms[code].players[socket.id]
    });
    console.log(`Room ${code} created by ${playerName}`);
  });

  socket.on('joinRoom', ({ roomCode, playerName }) => {
    const code = roomCode.toUpperCase().trim();
    if (!rooms[code]) {
      socket.emit('error', { message: 'Oda bulunamadı: ' + code });
      return;
    }

    socket.join(code);
    socket.roomCode = code;

    const usedIndices = Object.values(rooms[code].players).map(p => p.spawnIndex);
    const spawn = getSpawnPoint(usedIndices);
    const colorIndex = Object.keys(rooms[code].players).length % PLAYER_COLORS.length;

    rooms[code].players[socket.id] = {
      id: socket.id,
      name: playerName || 'Player',
      x: spawn.x, y: spawn.y, z: spawn.z,
      rotY: 0, health: 100, kills: 0, deaths: 0,
      color: PLAYER_COLORS[colorIndex],
      spawnIndex: spawn.spawnIndex
    };

    socket.emit('roomJoined', {
      roomCode: code,
      playerId: socket.id,
      players: rooms[code].players,
      yourData: rooms[code].players[socket.id]
    });

    socket.to(code).emit('playerJoined', {
      player: rooms[code].players[socket.id]
    });

    console.log(`${playerName} joined room ${code}`);
  });

  socket.on('playerMove', (data) => {
    const code = socket.roomCode;
    if (!code || !rooms[code] || !rooms[code].players[socket.id]) return;

    const p = rooms[code].players[socket.id];
    p.x = data.x; p.y = data.y; p.z = data.z;
    p.rotY = data.rotY;

    socket.to(code).emit('playerMoved', {
      id: socket.id, x: data.x, y: data.y, z: data.z,
      rotY: data.rotY, pitch: data.pitch
    });
  });

  socket.on('shoot', (data) => {
    const code = socket.roomCode;
    if (!code || !rooms[code]) return;

    io.to(code).emit('playerShot', {
      shooterId: socket.id,
      origin: data.origin,
      direction: data.direction
    });
  });

  socket.on('hit', ({ targetId, damage }) => {
    const code = socket.roomCode;
    if (!code || !rooms[code]) return;

    const target = rooms[code].players[targetId];
    const shooter = rooms[code].players[socket.id];
    if (!target || !shooter) return;

    target.health -= damage;

    if (target.health <= 0) {
      target.health = 0;
      shooter.kills = (shooter.kills || 0) + 1;
      target.deaths = (target.deaths || 0) + 1;

      io.to(code).emit('playerDied', {
        deadId: targetId,
        killerId: socket.id,
        killerName: shooter.name,
        deadName: target.name,
        scores: getScores(rooms[code].players)
      });

      setTimeout(() => {
        if (!rooms[code]) return;
        const usedIndices = Object.values(rooms[code].players)
          .filter(p => p.id !== targetId && p.health > 0)
          .map(p => p.spawnIndex);
        const spawn = getSpawnPoint(usedIndices);
        target.health = 100;
        target.x = spawn.x; target.y = spawn.y; target.z = spawn.z;
        target.spawnIndex = spawn.spawnIndex;
        io.to(code).emit('playerRespawned', {
          id: targetId,
          x: spawn.x, y: spawn.y, z: spawn.z,
          health: 100
        });
      }, 3000);
    } else {
      io.to(code).emit('playerHit', {
        targetId, damage, health: target.health
      });
    }
  });

  socket.on('disconnect', () => {
    const code = socket.roomCode;
    if (code && rooms[code]) {
      delete rooms[code].players[socket.id];
      socket.to(code).emit('playerLeft', { id: socket.id });
      if (Object.keys(rooms[code].players).length === 0) {
        delete rooms[code];
        console.log(`Room ${code} deleted (empty)`);
      }
    }
    console.log('Disconnected:', socket.id);
  });
});

function getScores(players) {
  return Object.values(players).map(p => ({
    id: p.id, name: p.name, kills: p.kills || 0, deaths: p.deaths || 0, color: p.color
  })).sort((a, b) => b.kills - a.kills);
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`FPS Server running on http://localhost:${PORT}`));
