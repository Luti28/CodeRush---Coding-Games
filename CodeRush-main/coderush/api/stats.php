<?php
// ============================================================
// Mock User Stats
// ============================================================

jsonResponse(true, 'OK', [
    'stats' => [
        'avg_wpm' => 0,
        'avg_accuracy' => 0,
        'total_games' => 0,
        'best_score' => 0,
        'total_errors' => 0,
    ],
    'history' => []
]);
