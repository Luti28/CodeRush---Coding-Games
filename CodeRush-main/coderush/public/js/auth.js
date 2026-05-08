// ============================================================
// auth.js — Guest Mode Authentication
// ============================================================

const Auth = {
    user: null,

    init() {
        // Cek apakah sudah ada username tersimpan
        const saved = sessionStorage.getItem('cr_user');
        if (saved) {
            this.user = JSON.parse(saved);
            document.getElementById('user-display-name').textContent = this.user.username;
            socketClient.connect();
            showScreen('home');
        } else {
            showScreen('login');
        }
    },

    enterAsGuest() {
        const input = document.getElementById('login-username');
        const username = input.value.trim();
        if (!username) {
            showToast('Masukkan nama dulu!', 'error');
            return;
        }
        if (username.length < 2) {
            showToast('Nama minimal 2 karakter!', 'error');
            return;
        }

        this.user = {
            id: 'guest_' + Math.random().toString(36).substr(2, 8),
            username: username
        };
        sessionStorage.setItem('cr_user', JSON.stringify(this.user));
        document.getElementById('user-display-name').textContent = username;

        // Konek ke Socket.IO
        socketClient.connect();

        showToast('Selamat datang, ' + username + '! 🎮', 'success');
        showScreen('home');
    },

    logout() {
        sessionStorage.removeItem('cr_user');
        this.user = null;
        socketClient.disconnect();
        showScreen('login');
    },

    getUsername() {
        return this.user?.username || 'Player';
    },

    getUserId() {
        return this.user?.id || 'guest_unknown';
    }
};
