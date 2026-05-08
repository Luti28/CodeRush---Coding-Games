// ============================================================
// lobby.js — Room Management & Lobby UI
// ============================================================

const Lobby = {
    currentRoom: null,
    isHost: false,
    selectedMode: 'typeracer',

    init() {
        // Setup socket listeners
        socketClient.on('room_joined', this.onRoomJoined.bind(this));
        socketClient.on('player_joined', this.onPlayerJoined.bind(this));
        socketClient.on('player_left', this.onPlayerLeft.bind(this));
        socketClient.on('player_ready_update', this.onReadyUpdate.bind(this));
        socketClient.on('host_changed', this.onHostChanged.bind(this));
        socketClient.on('countdown_start', this.onCountdownStart.bind(this));
        socketClient.on('countdown_tick', this.onCountdownTick.bind(this));
        socketClient.on('game_start', this.onGameStart.bind(this));
        socketClient.on('game_over', this.onGameOver.bind(this));
    },

    showModeSetup(mode) {
        this.selectedMode = mode;
        const titles = {
            'typeracer': '🏎️ TYPERACER',
            'find_the_bug': '🐛 FIND THE BUG',
            'write_code': '⌨️ WRITE YOUR CODE'
        };
        document.getElementById('setup-mode-title').textContent = titles[mode];

        // Tampilkan opsi ekstra jika ada (misal waktu untuk write_code)
        const extra = document.getElementById('setup-extra-options');
        extra.innerHTML = '';
        if (mode === 'write_code') {
            extra.innerHTML = `
                <select id="setup-time-limit">
                    <option value="60">⏱ 60 Detik</option>
                    <option value="120">⏱ 120 Detik</option>
                    <option value="30">⏱ 30 Detik</option>
                </select>
                <select id="setup-language">
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                </select>
            `;
        } else if (mode === 'typeracer') {
            extra.innerHTML = `
                <select id="setup-language">
                    <option value="html">HTML</option>
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="php">PHP</option>
                </select>
            `;
        }
        
        showScreen('mode-setup');
    },

    createRoom() {
        if (!socketClient.connected) socketClient.connect();
        
        const data = {
            action: 'create',
            mode: this.selectedMode,
            userId: Auth.getUserId(),
            username: Auth.getUsername(),
            maxPlayers: this.selectedMode === 'write_code' ? 2 : 4
        };
        
        socketClient.emit('join_room', data);
    },

    joinRoom() {
        const codeInput = document.getElementById('join-room-code');
        const code = codeInput.value.trim().toUpperCase();
        
        if (code.length !== 6) {
            showToast('Kode room harus 6 karakter!', 'error');
            return;
        }

        if (!socketClient.connected) socketClient.connect();
        
        const data = {
            action: 'join',
            roomCode: code,
            userId: Auth.getUserId(),
            username: Auth.getUsername()
        };
        
        socketClient.emit('join_room', data);
        codeInput.value = '';
    },

    leaveRoom() {
        if (this.currentRoom) {
            socketClient.emit('leave_room', { roomCode: this.currentRoom });
            this.currentRoom = null;
            this.isHost = false;
        }
        showScreen('menu');
    },

    toggleReady() {
        if (!this.currentRoom) return;
        socketClient.emit('player_ready', { roomCode: this.currentRoom });
    },

    async startGame() {
        if (!this.isHost || !this.currentRoom) return;

        // Fetch soal dari API sebelum start
        let gameData = null;
        try {
            const btn = document.getElementById('btn-start');
            btn.disabled = true;
            btn.textContent = 'Menyiapkan...';

            if (this.selectedMode === 'typeracer') {
                const lang = document.getElementById('setup-language')?.value || 'javascript';
                const res = await api.get('/api/snippets/random', { language: lang });
                if (res.success) gameData = res.snippet;
            } else if (this.selectedMode === 'find_the_bug') {
                const res = await api.get('/api/bugs/random');
                if (res.success) gameData = res.challenges;
            } else if (this.selectedMode === 'write_code') {
                const lang = document.getElementById('setup-language')?.value || 'javascript';
                const res = await api.get('/api/challenges/random', { language: lang });
                if (res.success) {
                    gameData = res.challenge;
                    gameData.timeLimit = parseInt(document.getElementById('setup-time-limit')?.value || 60);
                }
            }

            if (!gameData) {
                showToast('Gagal memuat data game!', 'error');
                btn.disabled = false;
                btn.textContent = '🚀 START GAME';
                return;
            }

            // Emit start
            socketClient.emit('start_game', { 
                roomCode: this.currentRoom,
                gameData: gameData
            });

        } catch (e) {
            console.error(e);
            showToast('Terjadi kesalahan.', 'error');
            document.getElementById('btn-start').disabled = false;
        }
    },

    copyRoomCode() {
        if (!this.currentRoom) return;
        navigator.clipboard.writeText(this.currentRoom);
        showToast('Kode disalin!', 'success');
    },

    playAgain() {
        if (this.currentRoom) {
            socketClient.emit('back_to_lobby', { roomCode: this.currentRoom });
            showScreen('lobby');
        } else {
            showScreen('menu');
        }
    },

    // ============================================================
    // Socket Event Handlers
    // ============================================================
    
    onRoomJoined(data) {
        this.currentRoom = data.room.code;
        this.isHost = data.isHost;
        this.selectedMode = data.room.mode;
        
        document.getElementById('lobby-room-code').textContent = this.currentRoom;
        document.getElementById('lobby-mode-badge').textContent = this.selectedMode.toUpperCase().replace(/_/g, ' ');
        
        this.renderPlayers(data.players);
        
        const btnReady = document.getElementById('btn-ready');
        const btnStart = document.getElementById('btn-start');
        
        // Reset ready btn
        btnReady.classList.remove('btn-green');
        btnReady.classList.add('btn-outline');
        btnReady.textContent = '✅ READY';
        
        if (this.isHost) {
            btnStart.style.display = 'inline-block';
            btnStart.disabled = true; // wait for all ready
        } else {
            btnStart.style.display = 'none';
        }

        showScreen('lobby');
    },

    onPlayerJoined(data) {
        this.renderPlayers(data.players);
        showToast(`${data.username} bergabung!`, 'success');
    },

    onPlayerLeft(data) {
        this.renderPlayers(data.players);
        showToast(`${data.username} keluar.`, 'error');
    },

    onReadyUpdate(data) {
        this.renderPlayers(data.players);
        
        // Update my ready button visually
        const me = data.players.find(p => p.socketId === socketClient.id);
        const btnReady = document.getElementById('btn-ready');
        if (me) {
            if (me.isReady) {
                btnReady.textContent = 'BATAL READY';
                btnReady.classList.remove('btn-outline');
                btnReady.classList.add('btn-green');
                btnReady.style.borderColor = 'var(--green)';
                btnReady.style.color = 'var(--green)';
            } else {
                btnReady.textContent = '✅ READY';
                btnReady.classList.add('btn-outline');
                btnReady.style.borderColor = '';
                btnReady.style.color = '';
            }
        }

        if (this.isHost) {
            const btnStart = document.getElementById('btn-start');
            btnStart.style.display = 'inline-block';
            btnStart.disabled = !data.allReady;
        }
    },

    onHostChanged(data) {
        if (data.newHost === Auth.getUsername()) {
            this.isHost = true;
            document.getElementById('btn-start').style.display = 'inline-block';
            showToast('Kamu sekarang menjadi Host!', 'success');
        }
    },

    onCountdownStart(data) {
        document.getElementById('countdown-number').textContent = data.seconds;
        showScreen('countdown');
    },

    onCountdownTick(data) {
        const el = document.getElementById('countdown-number');
        el.textContent = data.seconds;
        // Trigger reflow for animation
        el.parentElement.style.animation = 'none';
        void el.parentElement.offsetWidth;
        el.parentElement.style.animation = 'countPulse 0.5s ease';
    },

    onGameStart(data) {
        if (data.mode === 'typeracer') {
            Typeracer.init(this.currentRoom, data.gameData);
            showScreen('typeracer');
        } else if (data.mode === 'find_the_bug') {
            FindBug.init(this.currentRoom, data.gameData);
            showScreen('findbug');
        } else if (data.mode === 'write_code') {
            WriteCode.init(this.currentRoom, data.gameData);
            showScreen('writecode');
        }
    },

    onGameOver(data) {
        // Prepare results screen
        const container = document.getElementById('results-ranking');
        container.innerHTML = '';
        
        document.getElementById('results-mode-label').textContent = data.mode.toUpperCase().replace(/_/g, ' ');

        // Sort results by rank/score
        const sorted = data.results.sort((a, b) => (a.rank || 99) - (b.rank || 99) || b.score - a.score);

        sorted.forEach(p => {
            const isMe = p.socketId === socketClient.id;
            let statsHtml = '';
            
            if (data.mode === 'typeracer') {
                statsHtml = `WPM: ${p.wpm} | Acc: ${p.accuracy}%`;
            } else if (data.mode === 'find_the_bug') {
                statsHtml = `Stage: ${p.currentStage}/5`;
            } else {
                statsHtml = `Selesai`;
            }

            container.innerHTML += `
                <div class="result-card ${p.rank ? 'rank-' + p.rank : ''}" style="${isMe ? 'border-left: 4px solid var(--red)' : ''}">
                    <div class="result-rank">${p.rank || '-'}</div>
                    <div class="result-info">
                        <div class="name">${p.username} ${isMe ? '(Kamu)' : ''}</div>
                        <div class="stats">${statsHtml}</div>
                    </div>
                    <div class="result-score">${p.score}</div>
                </div>
            `;
        });

        showScreen('results');
    },

    renderPlayers(players) {
        const container = document.getElementById('lobby-players');
        container.innerHTML = '';
        
        players.forEach(p => {
            const isMe = p.socketId === socketClient.id;
            const hostBadge = p.username === players[0].username ? '👑 Host' : '';
            
            container.innerHTML += `
                <div class="player-card ${p.isReady ? 'ready' : ''} ${hostBadge ? 'host' : ''}">
                    <div class="player-name">${p.username} ${isMe ? '(Kamu)' : ''}</div>
                    <div class="player-status">
                        ${hostBadge} ${hostBadge && p.isReady ? '•' : ''} 
                        ${p.isReady ? '<span style="color:var(--green)">Ready</span>' : 'Waiting...'}
                    </div>
                </div>
            `;
        });
    }
};

// Initialize listeners when app loads
window.addEventListener('DOMContentLoaded', () => {
    Lobby.init();
});
