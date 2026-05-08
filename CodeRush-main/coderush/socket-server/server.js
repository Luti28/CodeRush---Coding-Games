// ============================================================
// CodeRush — Socket.IO Realtime Server
// Server utama untuk mengelola room dan game events
// ============================================================

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const axios = require('axios');

const roomHandler = require('./handlers/roomHandler');
const typeracerHandler = require('./handlers/typeracerHandler');
const findBugHandler = require('./handlers/findBugHandler');
const writeCodeHandler = require('./handlers/writeCodeHandler');

const app = express();
app.use(cors());

// Serve Static Frontend (agar ngrok bisa akses UI di port 3001)
const path = require('path');
app.use(express.static(path.join(__dirname, '../public')));

app.use(express.json());

// ---- Local Code Executor (tanpa API eksternal) ----
const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');

function executeCode(language, code, stdin = '') {
    return new Promise((resolve) => {
        const tmpDir = os.tmpdir();
        let filePath, cmd, args;

        if (language === 'javascript') {
            filePath = path.join(tmpDir, `cr_${Date.now()}.js`);
            cmd = 'node';
            args = [filePath];
        } else if (language === 'python') {
            filePath = path.join(tmpDir, `cr_${Date.now()}.py`);
            cmd = 'python';
            args = [filePath];
        } else if (language === 'php') {
            filePath = path.join(tmpDir, `cr_${Date.now()}.php`);
            cmd = 'C:\\php\\php.exe';
            args = [filePath];
        } else {
            return resolve({ stdout: '', stderr: 'Bahasa tidak didukung: ' + language });
        }

        fs.writeFileSync(filePath, code, 'utf-8');

        const child = execFile(cmd, args, { timeout: 10000, maxBuffer: 1024 * 512 }, (error, stdout, stderr) => {
            // Hapus file temp
            try { fs.unlinkSync(filePath); } catch(e) {}

            if (error && error.killed) {
                return resolve({ stdout: '', stderr: 'Timeout: kode berjalan terlalu lama (>10 detik)' });
            }
            resolve({ stdout: stdout || '', stderr: stderr || '' });
        });

        // Kirim stdin jika ada
        if (stdin) {
            child.stdin.write(stdin);
            child.stdin.end();
        }
    });
}

app.post('/api/execute', async (req, res) => {
    try {
        const { language, code, stdin } = req.body;
        if (!code) return res.json({ success: false, message: 'Kode tidak boleh kosong.' });

        const result = await executeCode(language, code, stdin);

        return res.json({
            language: language,
            run: {
                stdout: result.stdout,
                stderr: result.stderr,
                code: result.stderr ? 1 : 0,
            }
        });
    } catch (err) {
        console.error('[EXECUTE ERROR]', err.message);
        return res.json({
            success: false,
            message: 'Gagal menjalankan kode.',
            run: { stdout: '', stderr: err.message }
        });
    }
});

// Proxy other API requests ke PHP Mock API (localhost:8000)
const { createProxyMiddleware } = require('http-proxy-middleware');
app.use(createProxyMiddleware({ 
    target: 'http://localhost:8000', 
    changeOrigin: true,
    pathFilter: '/api'
}));

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// ============================================================
// State in-memory untuk room yang sedang aktif
// ============================================================
const activeRooms = {};
// Struktur activeRooms[roomCode] = {
//   code: string,
//   mode: 'typeracer' | 'find_the_bug' | 'write_code',
//   hostSocketId: string,
//   status: 'waiting' | 'countdown' | 'playing' | 'finished',
//   maxPlayers: number,
//   players: [{
//     socketId, userId, username, isReady, progress, currentStage,
//     score, wpm, accuracy, finished, finishRank, finishedAt, submissions
//   }],
//   gameData: object,         // snippet/challenges data
//   timers: { game, cleanup },
//   createdAt: Date
// }

// ============================================================
// Cleanup otomatis: hapus room yang tidak aktif > 30 menit
// ============================================================
const ROOM_TIMEOUT = 30 * 60 * 1000; // 30 menit

function scheduleRoomCleanup(roomCode) {
    const room = activeRooms[roomCode];
    if (!room) return;

    // Clear timer lama jika ada
    if (room.timers && room.timers.cleanup) {
        clearTimeout(room.timers.cleanup);
    }

    if (!room.timers) room.timers = {};
    room.timers.cleanup = setTimeout(() => {
        console.log(`[CLEANUP] Room ${roomCode} dihapus karena tidak aktif`);
        // Notify semua player di room
        io.to(roomCode).emit('error', { message: 'Room ditutup karena tidak aktif.' });
        // Hapus dari memory
        delete activeRooms[roomCode];
    }, ROOM_TIMEOUT);
}

// ============================================================
// Health check endpoint
// ============================================================
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        activeRooms: Object.keys(activeRooms).length,
        uptime: process.uptime()
    });
});

// ============================================================
// REST endpoint: daftar room aktif (untuk debugging)
// ============================================================
app.get('/rooms', (req, res) => {
    const rooms = Object.entries(activeRooms).map(([code, room]) => ({
        code,
        mode: room.mode,
        status: room.status,
        playerCount: room.players.length,
        maxPlayers: room.maxPlayers
    }));
    res.json({ rooms });
});

// ============================================================
// Socket.IO Connection Handler
// ============================================================
io.on('connection', (socket) => {
    console.log(`[CONNECT] Client terhubung: ${socket.id}`);

    // ---- Room Events ----
    socket.on('join_room', (data) => {
        roomHandler.joinRoom(io, socket, activeRooms, data);
        if (data.roomCode) scheduleRoomCleanup(data.roomCode);
    });

    socket.on('player_ready', (data) => {
        roomHandler.playerReady(io, socket, activeRooms, data);
        if (data.roomCode) scheduleRoomCleanup(data.roomCode);
    });

    socket.on('start_game', (data) => {
        roomHandler.startGame(io, socket, activeRooms, data);
        if (data.roomCode) scheduleRoomCleanup(data.roomCode);
    });

    socket.on('leave_room', (data) => {
        roomHandler.leaveRoom(io, socket, activeRooms, data);
    });

    socket.on('back_to_lobby', (data) => {
        roomHandler.backToLobby(io, socket, activeRooms, data);
    });

    // ---- Typeracer Events ----
    socket.on('progress_update', (data) => {
        typeracerHandler.progressUpdate(io, socket, activeRooms, data);
    });

    // ---- Find the Bug Events ----
    socket.on('stage_complete', (data) => {
        findBugHandler.stageComplete(io, socket, activeRooms, data);
    });

    socket.on('player_surrender', (data) => {
        findBugHandler.playerSurrender(io, socket, activeRooms, data);
    });

    // ---- Write Your Code Events ----
    socket.on('code_submitted', (data) => {
        writeCodeHandler.codeSubmitted(io, socket, activeRooms, data);
    });

    // ---- Disconnect ----
    socket.on('disconnect', () => {
        console.log(`[DISCONNECT] Client terputus: ${socket.id}`);
        roomHandler.handleDisconnect(io, socket, activeRooms);
    });
});

// ============================================================
// Start Server
// ============================================================
const PORT = 3001;
server.listen(PORT, () => {
    console.log(`\n====================================`);
    console.log(`  CodeRush Socket.IO Server`);
    console.log(`  Port: ${PORT}`);
    console.log(`  Status: RUNNING ✅`);
    console.log(`====================================\n`);
});
