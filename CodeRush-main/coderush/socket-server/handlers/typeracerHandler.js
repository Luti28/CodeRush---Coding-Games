// ============================================================
// Typeracer Handler — Progress update, finish detection, game_over
// ============================================================

const { endGame } = require('./roomHandler');

// ============================================================
// PROGRESS UPDATE — Player mengirim progress typing
// ============================================================
function progressUpdate(io, socket, activeRooms, data) {
    const { roomCode, progress, wpm, accuracy, streak } = data;
    const room = activeRooms[roomCode];
    if (!room || room.status !== 'playing') return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player || player.finished) return;

    // Update state player
    player.progress = Math.min(progress, 100);
    player.wpm = wpm || 0;
    player.accuracy = accuracy || 0;

    // Broadcast ke semua player di room
    io.to(roomCode).emit('room_state_update', {
        players: room.players.map(p => ({
            username: p.username,
            socketId: p.socketId,
            progress: p.progress,
            wpm: p.wpm,
            accuracy: p.accuracy,
            finished: p.finished,
            finishRank: p.finishRank
        }))
    });

    // Cek apakah player ini finish (progress >= 100)
    if (progress >= 100 && !player.finished) {
        player.finished = true;
        player.finishRank = room.players.filter(p => p.finished).length;
        player.finishedAt = Date.now();

        // Hitung skor typeracer
        player.score = calculateTyperacerScore(
            player.wpm,
            player.accuracy,
            player.finishRank,
            streak || 0
        );

        io.to(roomCode).emit('player_finished', {
            username: player.username,
            socketId: player.socketId,
            rank: player.finishRank,
            wpm: player.wpm,
            accuracy: player.accuracy,
            score: player.score
        });

        console.log(`[TYPERACER] ${player.username} finish #${player.finishRank} (WPM: ${player.wpm}, Acc: ${player.accuracy}%)`);

        // Cek apakah semua player sudah finish
        if (room.players.every(p => p.finished)) {
            endGame(io, room, roomCode, activeRooms);
        }
    }
}

// ============================================================
// Hitung skor Typeracer
// ============================================================
function calculateTyperacerScore(wpm, accuracy, rank, streak) {
    // Base Score
    let score = (wpm * 10) + (accuracy * 5);

    // Position Bonus
    const posBonus = [500, 300, 150, 50];
    score += posBonus[rank - 1] || 0;

    // Speed Bonus: WPM > 60
    if (wpm > 60) score += (wpm - 60) * 20;

    // Streak Bonus: setiap 10 karakter benar berturut-turut
    score += Math.floor(streak / 10) * 50;

    return Math.round(score);
}

module.exports = { progressUpdate, calculateTyperacerScore };
