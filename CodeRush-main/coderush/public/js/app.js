// ============================================================
// app.js — Main Router & Setup
// ============================================================

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById('screen-' + screenId);
    if (screen) screen.classList.add('active');
}

function showToast(msg, type = '') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'show ' + type;
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.className = ''; }, 3000);
}

const Leaderboard = {
    async load(mode) {
        // Update tabs
        document.querySelectorAll('.lb-tab').forEach(b => {
            b.classList.toggle('active', b.textContent.toLowerCase().includes(mode.split('_')[0]));
        });

        const tbody = document.getElementById('lb-body');
        tbody.innerHTML = '<tr><td colspan="5" class="lb-empty"><div class="spinner"></div></td></tr>';

        const res = await api.get('/api/leaderboard', { mode });
        if (res.success && res.leaderboard.length) {
            tbody.innerHTML = res.leaderboard.map((row, i) => `
                <tr class="${i < 3 ? 'rank-' + (i + 1) : ''}">
                    <td><div class="result-rank" style="font-size:1.2rem; min-width:20px;">${i + 1}</div></td>
                    <td style="font-weight:bold;">${escHtml(row.username)}</td>
                    <td style="color:var(--red); font-family:var(--font-heading); font-size:1.2rem;">${row.score}</td>
                    <td>${row.wpm ? row.wpm + ' WPM' : '-'}</td>
                    <td>${row.accuracy ? parseFloat(row.accuracy).toFixed(1) + '%' : '-'}</td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="5" class="lb-empty">Belum ada data.</td></tr>';
        }
    }
};

function escHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

window.addEventListener('DOMContentLoaded', () => {
    // Init Auth (checks session)
    Auth.init();
    
    // Setup Enter key for login
    document.getElementById('login-username')?.addEventListener('keydown', e => {
        if (e.key === 'Enter') Auth.enterAsGuest();
    });
});
