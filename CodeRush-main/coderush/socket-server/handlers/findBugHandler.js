// ============================================================
// Find the Bug Handler — Stage complete, hint, game_over
// ============================================================

const { endGame } = require('./roomHandler');

// ============================================================
// STAGE COMPLETE — Player menyelesaikan satu stage bug
// ============================================================
function stageComplete(io, socket, activeRooms, data) {
    const { roomCode, stage, timeTaken, hintsUsed, wrongAttempts } = data;
    const room = activeRooms[roomCode];
    if (!room || room.status !== 'playing') return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player || player.finished) return;

    // Update stage player
    player.currentStage = stage;

    // Hitung skor per stage
    const totalStages = 5;
    const totalTimePerStage = 120; // ~2 menit per stage
    
    let stageScore = 0;
    if (data.isSkipped) {
        stageScore = 0;
    } else {
        stageScore = calculateStageScore(timeTaken, totalTimePerStage, hintsUsed, wrongAttempts);
    }
    
    player.score += stageScore;

    // Broadcast stage update ke semua player
    io.to(roomCode).emit('stage_update', {
        username: player.username,
        socketId: player.socketId,
        currentStage: player.currentStage,
        score: player.score,
        stageScore: stageScore,
        players: room.players.map(p => ({
            username: p.username,
            currentStage: p.currentStage,
            score: p.score,
            finished: p.finished
        }))
    });

    console.log(`[FIND BUG] ${player.username} selesai stage ${stage}/5 (+${stageScore} poin)`);

    // Cek apakah player selesai semua 5 stage
    if (stage >= totalStages) {
        player.finished = true;
        player.finishRank = room.players.filter(p => p.finished).length;
        player.finishedAt = Date.now();

        // Completion bonus
        player.score += 300;

        // Speed rank bonus
        const rankBonus = [400, 200, 100, 0];
        player.score += rankBonus[player.finishRank - 1] || 0;

        io.to(roomCode).emit('player_finished', {
            username: player.username,
            socketId: player.socketId,
            rank: player.finishRank,
            score: player.score
        });

        // Cek apakah semua sudah finish
        if (room.players.every(p => p.finished)) {
            endGame(io, room, roomCode, activeRooms);
        }
    }
}

// ============================================================
// PLAYER SURRENDER — Player menyerah di tengah game
// ============================================================
function playerSurrender(io, socket, activeRooms, data) {
    const { roomCode } = data;
    const room = activeRooms[roomCode];
    if (!room || room.status !== 'playing') return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player || player.finished) return;

    player.finished = true;
    player.finishRank = room.players.filter(p => p.finished).length;
    
    io.to(roomCode).emit('player_finished', {
        username: player.username,
        socketId: player.socketId,
        rank: player.finishRank,
        score: player.score,
        surrendered: true
    });

    console.log(`[FIND BUG] ${player.username} menyerah di room ${roomCode}`);

    // Cek apakah semua sudah finish
    if (room.players.every(p => p.finished)) {
        endGame(io, room, roomCode, activeRooms);
    }
}

// ============================================================
// Hitung skor per stage Find the Bug
// ============================================================
function calculateStageScore(timeTaken, totalTime, hintsUsed, wrongAttempts) {
    // Base Points
    let score = 200;

    // Time Bonus
    const timeRatio = Math.max(0, (totalTime - timeTaken) / totalTime);
    score += Math.round(timeRatio * 100);

    // Hint Penalty: -30 per hint
    score -= (hintsUsed || 0) * 30;

    // Wrong Attempt Penalty: -50 per percobaan salah
    score -= (wrongAttempts || 0) * 50;

    return Math.max(0, Math.round(score));
}

module.exports = { stageComplete, calculateStageScore, playerSurrender };
