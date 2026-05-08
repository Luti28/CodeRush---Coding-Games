<?php
// ============================================================
// Mock Leaderboard
// ============================================================

$mode = $_GET['mode'] ?? null;

$leaderboard = [
    ['username'=>'ProCoder','score'=>2850,'wpm'=>95,'accuracy'=>98.5,'mode'=>'typeracer'],
    ['username'=>'SpeedTyper','score'=>2400,'wpm'=>82,'accuracy'=>96.2,'mode'=>'typeracer'],
    ['username'=>'CodeNinja','score'=>2100,'wpm'=>78,'accuracy'=>94.0,'mode'=>'typeracer'],
    ['username'=>'BugHunter','score'=>1950,'wpm'=>0,'accuracy'=>0,'mode'=>'find_the_bug'],
    ['username'=>'DebugKing','score'=>1800,'wpm'=>0,'accuracy'=>0,'mode'=>'find_the_bug'],
    ['username'=>'AlgoMaster','score'=>1650,'wpm'=>0,'accuracy'=>0,'mode'=>'write_code'],
    ['username'=>'PythonPro','score'=>1500,'wpm'=>0,'accuracy'=>0,'mode'=>'write_code'],
];

if ($mode) {
    $leaderboard = array_values(array_filter($leaderboard, fn($l) => $l['mode'] === $mode));
}

jsonResponse(true, 'OK', ['leaderboard' => $leaderboard]);
