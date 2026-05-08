// ============================================================
// Write Your Code Handler — Submit code, timer sync, game_over
// ============================================================

const { endGame } = require('./roomHandler');

// ============================================================
// CODE SUBMITTED — Player submit kode
// ============================================================
function codeSubmitted(io, socket, activeRooms, data) {
    const { roomCode, testResults, timeRemaining, totalTime, codeLength } = data;
    const room = activeRooms[roomCode];
    if (!room || room.status !== 'playing') return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player || player.finished) return;

    // Hitung skor
    const totalTests = testResults?.length || 0;
    const passedTests = testResults?.filter(t => t.passed)?.length || 0;
    const score = calculateWriteCodeScore(passedTests, totalTests, timeRemaining, totalTime, codeLength);

    player.score = score;
    player.finished = true;
    player.finishRank = room.players.filter(p => p.finished).length;
    player.finishedAt = Date.now();
    player.submissions = (player.submissions || 0) + 1;

    // Broadcast ke semua player
    io.to(roomCode).emit('player_submitted', {
        username: player.username,
        socketId: player.socketId,
        rank: player.finishRank,
        score: player.score,
        passedTests,
        totalTests,
        timeRemaining
    });

    console.log(`[WRITE CODE] ${player.username} submit (${passedTests}/${totalTests} tests, score: ${score})`);

    // Cek apakah semua player sudah submit
    if (room.players.every(p => p.finished)) {
        // Tentukan winner bonus
        const sorted = [...room.players].sort((a, b) => {
            // Lebih banyak test pass + lebih cepat submit = winner
            const aTests = a.submissions > 0 ? a.score : 0;
            const bTests = b.submissions > 0 ? b.score : 0;
            return bTests - aTests;
        });

        if (sorted.length >= 2 && sorted[0].score > sorted[1].score) {
            sorted[0].score += 300; // Winner bonus
        }

        endGame(io, room, roomCode, activeRooms);
    }
}

// ============================================================
// Hitung skor Write Your Code
// ============================================================
function calculateWriteCodeScore(passedTests, totalTests, timeRemaining, totalTime, codeLength) {
    let score = 0;

    // Execution Score
    if (totalTests > 0) {
        if (passedTests === totalTests) {
            score += 500;
        } else {
            score += Math.round((passedTests / totalTests) * 400);
        }
    }

    // Speed Score (berdasarkan sisa waktu)
    if (totalTime > 0) {
        const timeRatio = (timeRemaining || 0) / totalTime;
        if (timeRatio > 0.75) score += 200;
        else if (timeRatio > 0.5) score += 100;
        else if (timeRatio > 0.25) score += 50;
    }

    // Code Quality (berdasarkan jumlah baris)
    const lines = codeLength || 0;
    if (lines > 0 && lines <= 5) score += 100;
    else if (lines <= 10) score += 50;

    return Math.round(score);
}

module.exports = { codeSubmitted, calculateWriteCodeScore };
