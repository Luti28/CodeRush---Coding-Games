// ============================================================
// findBug.js — Mode 2: Find the Bug Logic
// ============================================================

const FindBug = (() => {
    let roomCode = null;
    let challenges = [];
    let currentStage = 0;
    let stageStartTime = null;
    let hintsUsed = 0;
    let wrongAttempts = 0;
    let selectedLine = null;
    let isActive = false;

    function init(code, data) {
        roomCode = code;
        challenges = data;
        currentStage = 0;
        isActive = true;
        
        // Listeners
        socketClient.on('stage_update', handleStageUpdate);
        socketClient.on('timer_tick', handleTimerTick);
        socketClient.on('player_finished', handlePlayerFinished);

        loadStage(0);
    }

    function loadStage(index) {
        if (index >= challenges.length) {
            isActive = false;
            document.getElementById('findbug-code').innerHTML = '<div style="padding:20px; text-align:center; color:var(--green)">Menunggu pemain lain selesai...</div>';
            return;
        }

        currentStage = index;
        const challenge = challenges[currentStage];
        stageStartTime = Date.now();
        hintsUsed = 0;
        wrongAttempts = 0;
        selectedLine = null;

        document.getElementById('findbug-stage').textContent = `Stage ${currentStage + 1}/${challenges.length}`;
        document.getElementById('findbug-fix-input').value = '';
        hideFeedback();

        renderCode(challenge.buggy_code);
    }

    function renderCode(codeString) {
        const container = document.getElementById('findbug-code');
        const lines = codeString.split('\n');
        
        container.innerHTML = lines.map((line, i) => `
            <div class="code-line" id="fb-line-${i}" onclick="FindBug.selectLine(${i})">
                <div class="line-number">${i + 1}</div>
                <div class="line-content">${escHtml(line)}</div>
            </div>
        `).join('');
    }

    function selectLine(index) {
        if (!isActive) return;
        
        // Remove prev selection
        if (selectedLine !== null) {
            const prev = document.getElementById(`fb-line-${selectedLine}`);
            if(prev) prev.classList.remove('selected');
        }
        
        selectedLine = index;
        const el = document.getElementById(`fb-line-${index}`);
        if(el) el.classList.add('selected');
        
        document.getElementById('findbug-fix-input').focus();
    }

    function submitFix() {
        if (!isActive) return;
        
        if (selectedLine === null) {
            showFeedback('Pilih baris yang mengandung bug terlebih dahulu!', 'error');
            return;
        }

        const input = document.getElementById('findbug-fix-input').value;
        if (!input.trim()) {
            showFeedback('Masukkan perbaikan kode.', 'error');
            return;
        }

        const challenge = challenges[currentStage];
        
        // Validasi: baris harus benar (1-indexed dalam DB, 0-indexed di UI)
        if (selectedLine + 1 !== challenge.correct_line) {
            wrongAttempts++;
            showFeedback('Bug bukan di baris tersebut. Coba cari lagi!', 'error');
            return;
        }

        // Validasi: kode fix harus mirip (abaikan spasi berlebih untuk kelonggaran)
        const normalize = (str) => str.replace(/\s+/g, '').trim();
        
        if (normalize(input) === normalize(challenge.correct_fix)) {
            // BENAR
            showFeedback('Benar! Lanjut ke stage berikutnya...', 'success');
            
            // Visual green line
            document.getElementById(`fb-line-${selectedLine}`).classList.remove('selected');
            document.getElementById(`fb-line-${selectedLine}`).classList.add('correct-line');
            
            const timeTaken = Math.round((Date.now() - stageStartTime) / 1000);
            
            // Emit success
            socketClient.emit('stage_complete', {
                roomCode,
                stage: currentStage + 1, // kirim stage yang baru diselesaikan (1-5)
                timeTaken,
                hintsUsed,
                wrongAttempts
            });

            // Lanjut next stage setelah delay
            setTimeout(() => {
                loadStage(currentStage + 1);
            }, 1000);

        } else {
            // SALAH FIX
            wrongAttempts++;
            showFeedback('Perbaikan salah. Perhatikan sintaks dan logikanya.', 'error');
        }
    }

    function useHint() {
        if (!isActive) return;
        hintsUsed++;
        const challenge = challenges[currentStage];
        showFeedback('💡 Hint: ' + challenge.hint, 'success');
    }

    function skipStage() {
        if (!isActive) return;
        
        if (!confirm('Yakin ingin skip stage ini? Kamu akan mendapatkan 0 poin untuk stage ini.')) return;

        showFeedback('Stage di-skip. Lanjut ke berikutnya...', 'warning');

        // Emit skip (timeTaken tinggi agar skor 0, atau kita handle di server)
        socketClient.emit('stage_complete', {
            roomCode,
            stage: currentStage + 1,
            timeTaken: 999, // dummy
            hintsUsed: 0,
            wrongAttempts: 0,
            isSkipped: true
        });

        setTimeout(() => {
            loadStage(currentStage + 1);
        }, 1000);
    }

    function surrender() {
        if (!isActive) return;

        if (!confirm('Yakin ingin menyerah? Kamu akan berhenti bermain dan menunggu hasil akhir.')) return;

        isActive = false;
        socketClient.emit('player_surrender', { roomCode });
        
        document.getElementById('findbug-code').innerHTML = '<div style="padding:20px; text-align:center; color:var(--red)">Kamu telah menyerah. Menunggu pemain lain selesai...</div>';
    }

    function showFeedback(msg, type) {
        const el = document.getElementById('findbug-feedback');
        el.textContent = msg;
        el.className = 'findbug-feedback ' + type;
    }
    function hideFeedback() {
        const el = document.getElementById('findbug-feedback');
        el.className = 'findbug-feedback';
    }

    function handleStageUpdate(data) {
        // Update sidebar
        const sidebar = document.getElementById('findbug-players-sidebar');
        sidebar.innerHTML = data.players.map(p => `
            <div class="sidebar-player">
                <span>${p.username}</span>
                <span class="stage-badge">Stage ${p.currentStage}/5</span>
            </div>
        `).join('');
    }

    function handleTimerTick(data) {
        const min = Math.floor(data.timeRemaining / 60);
        const sec = data.timeRemaining % 60;
        document.getElementById('findbug-timer').textContent = `⏱ ${min}:${sec.toString().padStart(2, '0')}`;
    }

    function handlePlayerFinished(data) {
        // Optional visual indicator in sidebar
    }

    function escHtml(str) {
        return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    return { init, selectLine, submitFix, useHint, skipStage, surrender };
})();
