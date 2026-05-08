// ============================================================
// Room Handler — Kelola join, ready, start, leave room
// ============================================================

// Generate room code 6 karakter alphanumeric uppercase
function generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// Cari player di semua room berdasarkan socketId
function findPlayerRoom(activeRooms, socketId) {
    for (const [code, room] of Object.entries(activeRooms)) {
        const player = room.players.find(p => p.socketId === socketId);
        if (player) return { code, room, player };
    }
    return null;
}

// ============================================================
// JOIN ROOM — Player masuk ke room
// ============================================================
function joinRoom(io, socket, activeRooms, data) {
    const { roomCode, userId, username, mode, maxPlayers, action } = data;

    // CREATE ROOM
    if (action === 'create') {
        let code = roomCode || generateRoomCode();
        // Pastikan kode unik
        while (activeRooms[code]) {
            code = generateRoomCode();
        }

        activeRooms[code] = {
            code,
            mode: mode || 'typeracer',
            hostSocketId: socket.id,
            status: 'waiting',
            maxPlayers: maxPlayers || 4,
            players: [],
            gameData: null,
            timers: {},
            createdAt: new Date()
        };

        // Langsung join juga
        const player = createPlayer(socket.id, userId, username);
        activeRooms[code].players.push(player);
        socket.join(code);

        socket.emit('room_joined', {
            room: sanitizeRoom(activeRooms[code]),
            players: activeRooms[code].players.map(sanitizePlayer),
            isHost: true
        });

        console.log(`[ROOM] ${username} membuat room ${code} (mode: ${mode})`);
        return;
    }

    // JOIN EXISTING ROOM
    if (!roomCode || !activeRooms[roomCode]) {
        socket.emit('error', { message: 'Room tidak ditemukan.' });
        return;
    }

    const room = activeRooms[roomCode];

    if (room.status !== 'waiting') {
        socket.emit('error', { message: 'Game sudah dimulai di room ini.' });
        return;
    }

    if (room.players.length >= room.maxPlayers) {
        socket.emit('error', { message: 'Room sudah penuh.' });
        return;
    }

    // Cek duplikat
    if (room.players.find(p => p.socketId === socket.id)) {
        socket.emit('error', { message: 'Kamu sudah di room ini.' });
        return;
    }

    const player = createPlayer(socket.id, userId, username);
    room.players.push(player);
    socket.join(roomCode);

    // Beritahu player yang join
    socket.emit('room_joined', {
        room: sanitizeRoom(room),
        players: room.players.map(sanitizePlayer),
        isHost: false
    });

    // Beritahu semua player lain
    socket.to(roomCode).emit('player_joined', {
        username: player.username,
        playerCount: room.players.length,
        players: room.players.map(sanitizePlayer)
    });

    console.log(`[ROOM] ${username} bergabung ke room ${roomCode} (${room.players.length}/${room.maxPlayers})`);
}

// ============================================================
// PLAYER READY — Toggle status ready
// ============================================================
function playerReady(io, socket, activeRooms, data) {
    const { roomCode } = data;
    const room = activeRooms[roomCode];
    if (!room) return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player) return;

    player.isReady = !player.isReady;

    io.to(roomCode).emit('player_ready_update', {
        players: room.players.map(sanitizePlayer),
        allReady: room.players.every(p => p.isReady)
    });

    console.log(`[READY] ${player.username} ${player.isReady ? '✅' : '❌'} di room ${roomCode}`);
}

// ============================================================
// START GAME — Host memulai game (broadcast countdown lalu start)
// ============================================================
function startGame(io, socket, activeRooms, data) {
    const { roomCode, gameData } = data;
    const room = activeRooms[roomCode];
    if (!room) return;

    // Hanya host yang bisa start
    if (room.hostSocketId !== socket.id) {
        socket.emit('error', { message: 'Hanya host yang bisa memulai game.' });
        return;
    }

    // Minimal 1 player (untuk testing solo juga bisa)
    if (room.players.length < 1) {
        socket.emit('error', { message: 'Minimal 1 player untuk memulai.' });
        return;
    }

    // Simpan game data (snippet/challenge dari frontend)
    room.gameData = gameData || null;
    room.status = 'countdown';

    // Reset semua player stats
    room.players.forEach(p => {
        p.progress = 0;
        p.currentStage = 0;
        p.score = 0;
        p.wpm = 0;
        p.accuracy = 100;
        p.finished = false;
        p.finishRank = null;
        p.finishedAt = null;
        p.submissions = 0;
        p.isReady = true;
    });

    // Broadcast countdown
    io.to(roomCode).emit('countdown_start', { seconds: 3 });

    let count = 3;
    const countdownInterval = setInterval(() => {
        count--;
        if (count > 0) {
            io.to(roomCode).emit('countdown_tick', { seconds: count });
        } else {
            clearInterval(countdownInterval);
            room.status = 'playing';
            room.startedAt = Date.now();

            io.to(roomCode).emit('game_start', {
                gameData: room.gameData,
                mode: room.mode,
                startTime: room.startedAt
            });

            // Mulai game timer berdasarkan mode
            startGameTimer(io, room, roomCode, activeRooms);

            console.log(`[GAME] Game dimulai di room ${roomCode} (mode: ${room.mode})`);
        }
    }, 1000);
}

// ============================================================
// GAME TIMER — Timer per mode
// ============================================================
function startGameTimer(io, room, roomCode, activeRooms) {
    let duration;
    switch (room.mode) {
        case 'typeracer':
            duration = 60; // 60 detik
            break;
        case 'find_the_bug':
            duration = 600; // 10 menit
            break;
        case 'write_code':
            duration = room.gameData?.timeLimit || 60; // dari setting host
            break;
        default:
            duration = 60;
    }

    room.timeRemaining = duration;

    room.timers.game = setInterval(() => {
        room.timeRemaining--;

        // Broadcast timer tick ke semua player
        io.to(roomCode).emit('timer_tick', {
            timeRemaining: room.timeRemaining,
            totalTime: duration
        });

        // Waktu habis
        if (room.timeRemaining <= 0) {
            clearInterval(room.timers.game);
            endGame(io, room, roomCode, activeRooms);
        }
    }, 1000);
}

// ============================================================
// END GAME — Akhiri game dan broadcast hasil
// ============================================================
function endGame(io, room, roomCode, activeRooms) {
    if (room.status === 'finished') return; // Prevent double-trigger

    room.status = 'finished';
    if (room.timers.game) clearInterval(room.timers.game);

    // Assign rank untuk yang belum finish
    let currentRank = room.players.filter(p => p.finished).length;
    room.players
        .filter(p => !p.finished)
        .sort((a, b) => b.progress - a.progress || b.score - a.score)
        .forEach(p => {
            currentRank++;
            p.finishRank = currentRank;
            p.finished = true;
            p.finishedAt = Date.now();

            // Hitung skor parsial jika belum ada skor (untuk yang tidak finish tepat waktu)
            if (p.score === 0) {
                if (room.mode === 'typeracer') {
                    // Skor dasar dari WPM dan Akurasi + bonus progress
                    p.score = Math.round((p.wpm * 10) + (p.accuracy * 5) + (p.progress * 2));
                } else if (room.mode === 'find_the_bug') {
                    // Find the bug sudah update skor per stage, jadi tidak perlu di sini
                } else if (room.mode === 'write_code') {
                    // Write code biasanya auto-submit, tapi jika gagal:
                    p.score = 0; 
                }
            }
        });

    io.to(roomCode).emit('game_over', {
        results: room.players.map(p => ({
            username: p.username,
            userId: p.userId,
            score: p.score,
            wpm: p.wpm,
            accuracy: p.accuracy,
            rank: p.finishRank,
            progress: p.progress,
            currentStage: p.currentStage,
            finished: p.finished
        })),
        mode: room.mode
    });

    console.log(`[GAME OVER] Room ${roomCode} selesai`);
}

// ============================================================
// BACK TO LOBBY — Reset status room untuk main lagi
// ============================================================
function backToLobby(io, socket, activeRooms, data) {
    const { roomCode } = data;
    const room = activeRooms[roomCode];
    if (!room) return;

    // Reset status room ke waiting jika sebelumnya finished
    if (room.status === 'finished') {
        room.status = 'waiting';
        // Reset semua player ke tidak ready
        room.players.forEach(p => p.isReady = false);
        
        io.to(roomCode).emit('player_ready_update', {
            players: room.players.map(sanitizePlayer),
            allReady: false
        });
        
        console.log(`[ROOM] Room ${roomCode} direset ke lobby oleh ${socket.id}`);
    }
}

// ============================================================
// LEAVE ROOM — Player keluar dari room
// ============================================================
function leaveRoom(io, socket, activeRooms, data) {
    const roomCode = data?.roomCode;
    removePlayerFromRoom(io, socket, activeRooms, roomCode);
}

// ============================================================
// DISCONNECT — Handle player disconnect
// ============================================================
function handleDisconnect(io, socket, activeRooms) {
    removePlayerFromRoom(io, socket, activeRooms);
}

function removePlayerFromRoom(io, socket, activeRooms, specificRoom) {
    const found = specificRoom
        ? { code: specificRoom, room: activeRooms[specificRoom], player: activeRooms[specificRoom]?.players.find(p => p.socketId === socket.id) }
        : findPlayerRoom(activeRooms, socket.id);

    if (!found || !found.room || !found.player) return;

    const { code, room, player } = found;

    // Hapus player dari room
    room.players = room.players.filter(p => p.socketId !== socket.id);
    socket.leave(code);

    // Beritahu player lain
    io.to(code).emit('player_left', {
        username: player.username,
        playerCount: room.players.length,
        players: room.players.map(sanitizePlayer)
    });

    console.log(`[LEAVE] ${player.username} keluar dari room ${code}`);

    // Jika room kosong, hapus
    if (room.players.length === 0) {
        if (room.timers.game) clearInterval(room.timers.game);
        if (room.timers.cleanup) clearTimeout(room.timers.cleanup);
        delete activeRooms[code];
        console.log(`[CLEANUP] Room ${code} dihapus (kosong)`);
        return;
    }

    // Jika host yang pergi, assign host baru
    if (room.hostSocketId === socket.id) {
        room.hostSocketId = room.players[0].socketId;
        io.to(code).emit('host_changed', {
            newHost: room.players[0].username
        });
    }

    // Jika game sedang berlangsung, cek apakah semua yang tersisa sudah finish
    if (room.status === 'playing') {
        const allFinished = room.players.every(p => p.finished);
        if (allFinished) {
            endGame(io, room, code, activeRooms);
        }
    }
}

// ============================================================
// Helper Functions
// ============================================================
function createPlayer(socketId, userId, username) {
    return {
        socketId,
        userId: userId || 'guest_' + Math.random().toString(36).substr(2, 6),
        username: username || 'Player',
        isReady: false,
        progress: 0,
        currentStage: 0,
        score: 0,
        wpm: 0,
        accuracy: 100,
        finished: false,
        finishRank: null,
        finishedAt: null,
        submissions: 0
    };
}

function sanitizePlayer(p) {
    return {
        socketId: p.socketId,
        userId: p.userId,
        username: p.username,
        isReady: p.isReady,
        progress: p.progress,
        currentStage: p.currentStage,
        score: p.score,
        wpm: p.wpm,
        accuracy: p.accuracy,
        finished: p.finished,
        finishRank: p.finishRank
    };
}

function sanitizeRoom(room) {
    return {
        code: room.code,
        mode: room.mode,
        status: room.status,
        maxPlayers: room.maxPlayers,
        playerCount: room.players.length
    };
}

module.exports = {
    joinRoom,
    playerReady,
    startGame,
    leaveRoom,
    handleDisconnect,
    endGame,
    backToLobby,
    findPlayerRoom,
    generateRoomCode
};
