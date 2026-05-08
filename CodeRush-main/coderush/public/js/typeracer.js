// ============================================================
// typeracer.js — Mode 1: Typeracer Logic
// ============================================================

const Typeracer = (() => {
    let roomCode = null;
    let snippet = '';
    let typedText = '';
    let startTime = null;
    let streak = 0;
    let isActive = false;
    let myPlayerState = {};

    function init(code, snippetData) {
        roomCode = code;
        snippet = snippetData.code_content;
        typedText = '';
        startTime = null;
        streak = 0;
        isActive = true;

        renderTypingArea();
        
        const input = document.getElementById('typeracer-input');
        input.value = '';
        input.disabled = false;
        input.focus();

        // Listen for socket updates
        socketClient.on('room_state_update', handleRoomStateUpdate);
        socketClient.on('player_finished', handlePlayerFinished);
        socketClient.on('timer_tick', handleTimerTick);

        // UI Reset
        document.getElementById('tr-score').textContent = '0';
        document.getElementById('tr-wpm').textContent = '0';
        document.getElementById('tr-accuracy').textContent = '100%';
        document.getElementById('tr-streak').textContent = '0';
    }

    function renderTypingArea() {
        const display = document.getElementById('typeracer-code-display');
        display.innerHTML = '';
        [...snippet].forEach((ch, i) => {
            const span = document.createElement('span');
            span.className = i === 0 ? 'char-cursor char-pending' : 'char-pending';
            span.textContent = ch;
            display.appendChild(span);
        });
    }

    function handleTyping(e) {
        if (!isActive) return;
        
        const input = e.target;
        typedText = input.value;
        
        if (!startTime) startTime = Date.now();

        // 1. Calculate stats locally
        let correct = 0;
        for (let i = 0; i < typedText.length; i++) {
            if (i < snippet.length && typedText[i] === snippet[i]) correct++;
        }

        const elapsed = (Date.now() - startTime) / 60000; // minutes
        const wpm = elapsed > 0 ? Math.round((correct / 5) / elapsed) : 0;
        const accuracy = typedText.length > 0 ? Math.round((correct / typedText.length) * 100) : 100;
        const progress = Math.min(100, Math.round((typedText.length / snippet.length) * 100));

        // Streak calculation (simple version: correct / 10)
        const newStreak = Math.floor(correct / 10);
        if (newStreak > streak) streak = newStreak;

        // 2. Update HUD
        document.getElementById('tr-wpm').textContent = wpm;
        document.getElementById('tr-accuracy').textContent = accuracy + '%';
        document.getElementById('tr-streak').textContent = streak;

        // 3. Update Text Display Colors
        const spans = document.querySelectorAll('#typeracer-code-display span');
        let cursor = typedText.length;
        
        spans.forEach((span, i) => {
            span.className = '';
            if (i < typedText.length) {
                span.className = typedText[i] === snippet[i] ? 'char-correct' : 'char-error';
            } else if (i === typedText.length) {
                span.className = 'char-cursor char-pending';
            } else {
                span.className = 'char-pending';
            }
        });

        // 4. Emit to server
        socketClient.emit('progress_update', {
            roomCode,
            progress,
            wpm,
            accuracy,
            streak
        });

        // 5. Check local finish
        if (typedText === snippet) {
            isActive = false;
            input.disabled = true;
            socketClient.emit('progress_update', { roomCode, progress: 100, wpm, accuracy, streak });
        }
    }

    function handleRoomStateUpdate(data) {
        renderRaceTrack(data.players);
        
        // Update my score if available in state
        const me = data.players.find(p => p.socketId === socketClient.id);
        if (me && me.score !== undefined) {
            document.getElementById('tr-score').textContent = me.score;
        }
    }

    function renderRaceTrack(players) {
        const track = document.getElementById('race-track');
        // Hanya render ulang jika jumlah player berubah, jika tidak cukup update posisinya
        if (track.children.length !== players.length) {
            track.innerHTML = players.map((p, i) => `
                <div class="race-lane" id="lane-${p.socketId}">
                    <div class="racer-info">
                        <span style="font-weight:bold; color:${p.socketId === socketClient.id ? 'var(--red)' : '#ccc'}">${p.username}</span>
                    </div>
                    <div class="racer-progress-bar">
                        <div class="racer-progress-fill" style="width: ${p.progress}%"></div>
                        <div class="finish-line"></div>
                        <div class="racer-emoji" style="right: -4px;">🏎️</div>
                    </div>
                    <div class="racer-wpm">${p.wpm || 0} WPM</div>
                </div>
            `).join('');
        } else {
            players.forEach(p => {
                const lane = document.getElementById(`lane-${p.socketId}`);
                if (lane) {
                    const fill = lane.querySelector('.racer-progress-fill');
                    const emoji = lane.querySelector('.racer-emoji');
                    const wpmEl = lane.querySelector('.racer-wpm');
                    
                    fill.style.width = `${p.progress}%`;
                    if(p.finished) {
                        emoji.textContent = '🏁';
                    }
                    wpmEl.textContent = `${p.wpm || 0} WPM`;
                }
            });
        }
    }

    function handlePlayerFinished(data) {
        const lane = document.getElementById(`lane-${data.socketId}`);
        if (lane) {
            const wpmEl = lane.querySelector('.racer-wpm');
            wpmEl.innerHTML = `<span style="color:var(--yellow)">Rank #${data.rank}</span>`;
            if (data.socketId === socketClient.id) {
                document.getElementById('tr-score').textContent = data.score;
            }
        }
    }

    function handleTimerTick(data) {
        const timer = document.getElementById('typeracer-timer');
        timer.textContent = `⏱ ${data.timeRemaining}s`;
        if (data.timeRemaining <= 10) {
            timer.className = 'game-timer danger';
        } else {
            timer.className = 'game-timer';
        }
    }

    // Attach listener
    document.addEventListener('DOMContentLoaded', () => {
        const input = document.getElementById('typeracer-input');
        if (input) {
            input.addEventListener('input', handleTyping);
            input.addEventListener('keydown', (e) => {
                // Prevent navigation keys that might mess up typing test
                if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
                    e.preventDefault();
                }
            });
        }
    });

    return { init };
})();
