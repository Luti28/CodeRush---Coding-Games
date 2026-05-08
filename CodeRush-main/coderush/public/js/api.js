// ============================================================
// api.js — Wrapper Fetch ke PHP API (mock Laravel)
// ============================================================

const API_BASE = ''; // Menggunakan relative path agar works dengan proxy/ngrok

const api = {
    async post(endpoint, body) {
        try {
            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json', 
                    'Accept': 'application/json',
                    'ngrok-skip-browser-warning': '69420'
                },
                body: JSON.stringify(body),
            });
            const data = await res.json();
            return data;
        } catch (e) {
            console.error('[API POST Error]', endpoint, e);
            return { success: false, message: 'Koneksi ke server gagal atau response tidak valid.' };
        }
    },
    async get(endpoint, params = {}) {
        try {
            const q = new URLSearchParams(params).toString();
            const url = `${API_BASE}${endpoint}${q ? '?' + q : ''}`;
            const res = await fetch(url, { 
                headers: { 
                    'Accept': 'application/json',
                    'ngrok-skip-browser-warning': '69420'
                } 
            });
            const data = await res.json();
            return data;
        } catch (e) {
            console.error('[API GET Error]', endpoint, e);
            return { success: false, message: 'Koneksi ke server gagal atau response tidak valid.' };
        }
    }
};
