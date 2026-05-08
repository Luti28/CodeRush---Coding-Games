// ============================================================
// writeCode.js — Mode 3: Write Your Code Logic
// ============================================================

const WriteCode = (() => {
    let roomCode = null;
    let challenge = null;
    let isActive = false;
    let totalTime = 60;
    let currentTimeLeft = 60;

    function init(code, data) {
        roomCode = code;
        challenge = data;
        isActive = true;
        totalTime = data.timeLimit || 60;
        currentTimeLeft = totalTime;

        // Render UI
        document.getElementById('writecode-title').textContent = challenge.title;
        document.getElementById('writecode-description').textContent = challenge.description;
        document.getElementById('writecode-lang').textContent = challenge.language;
        
        const editor = document.getElementById('writecode-editor');
        editor.value = challenge.starter_code;
        editor.disabled = false;
        
        document.getElementById('writecode-results').style.display = 'none';
        
        const btnSubmit = document.getElementById('btn-submit-code');
        btnSubmit.disabled = false;
        btnSubmit.textContent = '▶ Submit & Run';

        // Setup Editor Tab Key
        setupEditor(editor);

        // Listeners
        socketClient.on('timer_tick', handleTimerTick);
    }

    function setupEditor(editor) {
        // Remove old listener if exists to prevent duplicates
        editor.onkeydown = function(e) {
            if (e.key === 'Tab') {
                e.preventDefault();
                const start = this.selectionStart;
                const end = this.selectionEnd;
                // Insert 4 spaces
                this.value = this.value.substring(0, start) + "    " + this.value.substring(end);
                this.selectionStart = this.selectionEnd = start + 4;
            }
        };
    }

    async function submitCode() {
        if (!isActive) return;
        
        const btnSubmit = document.getElementById('btn-submit-code');
        btnSubmit.disabled = true;
        btnSubmit.textContent = 'Running...';
        
        const editor = document.getElementById('writecode-editor');
        const code = editor.value;

        // Execute tests
        const results = [];
        const resultContainer = document.getElementById('writecode-test-list');
        resultContainer.innerHTML = '<div style="color:var(--gray)">Menjalankan test case...</div>';
        document.getElementById('writecode-results').style.display = 'block';

        let html = '';
        let passCount = 0;

        for (let i = 0; i < challenge.test_cases.length; i++) {
            const tc = challenge.test_cases[i];
            
            // Build runner code to print output of the test case
            const fullCode = buildTestRunner(challenge.language, code, tc);
            
            // Call API execute (Piston)
            const res = await api.post('/api/execute', {
                language: challenge.language,
                code: fullCode
            });

            // Parse result
            let actual = '';
            let passed = false;
            
            if (res.run && res.run.stdout !== undefined) {
                actual = res.run.stdout.trim();
                passed = actual === tc.expected.trim();
            } else {
                actual = 'Error: ' + (res.message || 'Execution failed');
            }

            if (passed) passCount++;
            
            results.push({ passed, actual, expected: tc.expected });

            html += `
                <div class="test-case ${passed ? 'pass' : 'fail'}">
                    <div>Test ${i+1}: ${escHtml(tc.input)}</div>
                    <div style="font-size:0.8rem; margin-top:4px;">
                        Expected: ${escHtml(tc.expected)} <br>
                        Actual: ${escHtml(actual)}
                    </div>
                </div>
            `;
        }

        resultContainer.innerHTML = html;

        // Finish
        isActive = false;
        editor.disabled = true;
        btnSubmit.textContent = 'Submitted ✓';

        // Hitung lines of code untuk quality score
        const lines = code.split('\n').filter(l => l.trim().length > 0).length;

        socketClient.emit('code_submitted', {
            roomCode,
            testResults: results,
            timeRemaining: currentTimeLeft,
            totalTime: totalTime,
            codeLength: lines
        });
    }

    function buildTestRunner(lang, code, tc) {
        if (lang === 'javascript') {
            return `${code}\n\nconsole.log(${tc.input});`;
        }
        if (lang === 'python') {
            return `${code}\n\nprint(${tc.input})`;
        }
        if (lang === 'php') {
            return `<?php\n${code}\n\necho ${tc.input};\n?>`;
        }
        return code;
    }

    function handleTimerTick(data) {
        currentTimeLeft = data.timeRemaining;
        const min = Math.floor(data.timeRemaining / 60);
        const sec = data.timeRemaining % 60;
        document.getElementById('writecode-timer').textContent = `⏱ ${min}:${sec.toString().padStart(2, '0')}`;
        
        // Auto submit if time runs out
        if (data.timeRemaining <= 0 && isActive) {
            showToast('Waktu habis! Mengirim kode otomatis...', 'warning');
            submitCode();
        }
    }

    function escHtml(str) {
        return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    return { init, submitCode };
})();
