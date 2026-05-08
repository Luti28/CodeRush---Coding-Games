// ============================================================
// socket.js — Socket.IO Client Wrapper
// ============================================================

const SOCKET_URL = window.location.origin; // Menyesuaikan dengan URL ngrok/host saat ini
let socket = null;
const listeners = {};

const socketClient = {
    connect() {
        if (socket && socket.connected) return socket;
        socket = io(SOCKET_URL, {
            extraHeaders: {
                "ngrok-skip-browser-warning": "69420"
            }
        });
        socket.on('connect', () => console.log('[Socket] Terhubung:', socket.id));
        socket.on('disconnect', () => console.log('[Socket] Terputus'));
        socket.on('error', (data) => {
            console.error('[Socket Error]', data.message);
            showToast(data.message, 'error');
        });

        // Attach stored listeners
        for (const event in listeners) {
            listeners[event].forEach(cb => socket.on(event, cb));
        }

        return socket;
    },
    disconnect() {
        if (socket) { socket.disconnect(); socket = null; }
    },
    emit(event, data) {
        if (socket && socket.connected) {
            socket.emit(event, data);
        } else if (socket) {
            // Buffer emit until connected
            socket.once('connect', () => {
                socket.emit(event, data);
            });
        } else {
            console.warn('[Socket] Belum terhubung, gagal emit:', event);
        }
    },
    on(event, callback) {
        if (!listeners[event]) listeners[event] = [];
        listeners[event].push(callback);
        if (socket) socket.on(event, callback);
    },
    off(event) {
        delete listeners[event];
        if (socket) socket.off(event);
    },
    get id() { return socket?.id; },
    get connected() { return socket?.connected || false; }
};
