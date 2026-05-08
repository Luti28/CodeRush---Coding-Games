<?php
// ============================================================
// CodeRush — PHP API Router (Mock Data, tanpa DB)
// Serve via: C:\php\php.exe -S localhost:8000 -t api
// ============================================================

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Parse URL path
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

// Helper: kirim JSON response
function jsonResponse($success, $message, $data = []) {
    echo json_encode(array_merge([
        'success' => $success,
        'message' => $message
    ], $data));
    exit;
}

// Helper: ambil JSON body
function getJsonBody() {
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

// ============================================================
// ROUTING
// ============================================================

// Snippets random
if ($uri === '/api/snippets/random' && $method === 'GET') {
    require __DIR__ . '/snippets.php';
}

// Bug challenges random
if ($uri === '/api/bugs/random' && $method === 'GET') {
    require __DIR__ . '/bugs.php';
}

// Code challenges random
if ($uri === '/api/challenges/random' && $method === 'GET') {
    require __DIR__ . '/challenges.php';
}

// Execute code (Handle by Node.js server, but kept here as placeholder if needed)
if ($uri === '/api/execute' && $method === 'POST') {
    jsonResponse(false, 'Harap gunakan endpoint Node.js untuk eksekusi kode.');
}

// Game save (mock)
if ($uri === '/api/game/save' && $method === 'POST') {
    $body = getJsonBody();
    jsonResponse(true, 'Hasil game berhasil disimpan (mock).', ['saved' => true]);
}

// Leaderboard (mock)
if ($uri === '/api/leaderboard' && $method === 'GET') {
    require __DIR__ . '/leaderboard.php';
}

// Stats (mock)
if ($uri === '/api/stats/me' && $method === 'GET') {
    require __DIR__ . '/stats.php';
}

// Auth mock
if ($uri === '/api/auth/me' && $method === 'GET') {
    jsonResponse(true, 'Guest user.', ['user' => ['id' => 1, 'username' => 'Guest']]);
}

// 404 fallback
http_response_code(404);
jsonResponse(false, 'Endpoint tidak ditemukan: ' . $uri);
