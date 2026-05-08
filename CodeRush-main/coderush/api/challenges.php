<?php
// ============================================================
// Mock Code Challenges — 10 soal coding untuk Write Your Code
// ============================================================

$challenges = [
    ['id'=>1,'title'=>'Sum Two Numbers','language'=>'javascript','difficulty'=>'easy','time_limit'=>60,
     'description'=>'Buat fungsi sum(a, b) yang mengembalikan hasil penjumlahan a dan b.',
     'starter_code'=>"function sum(a, b) {\n    // tulis kode di sini\n}",
     'test_cases'=>[
         ['input'=>'sum(1, 2)','expected'=>'3'],
         ['input'=>'sum(-1, 1)','expected'=>'0'],
         ['input'=>'sum(100, 200)','expected'=>'300']
     ]],
    ['id'=>2,'title'=>'Is Even','language'=>'javascript','difficulty'=>'easy','time_limit'=>60,
     'description'=>'Buat fungsi isEven(n) yang mengembalikan "true" jika n genap, "false" jika ganjil.',
     'starter_code'=>"function isEven(n) {\n    // tulis kode di sini\n}",
     'test_cases'=>[
         ['input'=>'isEven(4)','expected'=>'true'],
         ['input'=>'isEven(7)','expected'=>'false'],
         ['input'=>'isEven(0)','expected'=>'true']
     ]],
    ['id'=>3,'title'=>'Factorial','language'=>'javascript','difficulty'=>'medium','time_limit'=>60,
     'description'=>'Buat fungsi factorial(n) yang mengembalikan n! (n factorial).',
     'starter_code'=>"function factorial(n) {\n    // tulis kode di sini\n}",
     'test_cases'=>[
         ['input'=>'factorial(5)','expected'=>'120'],
         ['input'=>'factorial(0)','expected'=>'1'],
         ['input'=>'factorial(3)','expected'=>'6']
     ]],
    ['id'=>4,'title'=>'Reverse String','language'=>'javascript','difficulty'=>'medium','time_limit'=>60,
     'description'=>'Buat fungsi reverseStr(s) yang membalik string s.',
     'starter_code'=>"function reverseStr(s) {\n    // tulis kode di sini\n}",
     'test_cases'=>[
         ['input'=>'reverseStr("hello")','expected'=>'olleh'],
         ['input'=>'reverseStr("abc")','expected'=>'cba'],
         ['input'=>'reverseStr("")','expected'=>'']
     ]],
    ['id'=>5,'title'=>'FizzBuzz Single','language'=>'javascript','difficulty'=>'medium','time_limit'=>90,
     'description'=>'Buat fungsi fizzBuzz(n): return "FizzBuzz" jika habis dibagi 3 dan 5, "Fizz" jika habis dibagi 3, "Buzz" jika habis dibagi 5, atau n sebagai string.',
     'starter_code'=>"function fizzBuzz(n) {\n    // tulis kode di sini\n}",
     'test_cases'=>[
         ['input'=>'fizzBuzz(15)','expected'=>'FizzBuzz'],
         ['input'=>'fizzBuzz(3)','expected'=>'Fizz'],
         ['input'=>'fizzBuzz(5)','expected'=>'Buzz'],
         ['input'=>'fizzBuzz(7)','expected'=>'7']
     ]],
    ['id'=>6,'title'=>'Sum of List','language'=>'python','difficulty'=>'easy','time_limit'=>60,
     'description'=>'Buat fungsi sum_list(lst) yang mengembalikan total semua elemen dalam list.',
     'starter_code'=>"def sum_list(lst):\n    # tulis kode di sini\n    pass",
     'test_cases'=>[
         ['input'=>'sum_list([1, 2, 3])','expected'=>'6'],
         ['input'=>'sum_list([])','expected'=>'0'],
         ['input'=>'sum_list([10, -5])','expected'=>'5']
     ]],
    ['id'=>7,'title'=>'Is Palindrome','language'=>'python','difficulty'=>'easy','time_limit'=>60,
     'description'=>'Buat fungsi is_palindrome(s) yang mengembalikan True jika string s adalah palindrome.',
     'starter_code'=>"def is_palindrome(s):\n    # tulis kode di sini\n    pass",
     'test_cases'=>[
         ['input'=>'is_palindrome("racecar")','expected'=>'True'],
         ['input'=>'is_palindrome("hello")','expected'=>'False'],
         ['input'=>'is_palindrome("aba")','expected'=>'True']
     ]],
    ['id'=>8,'title'=>'Count Vowels','language'=>'python','difficulty'=>'medium','time_limit'=>60,
     'description'=>'Buat fungsi count_vowels(s) yang menghitung jumlah huruf vokal (a,e,i,o,u) dalam string.',
     'starter_code'=>"def count_vowels(s):\n    # tulis kode di sini\n    pass",
     'test_cases'=>[
         ['input'=>'count_vowels("hello")','expected'=>'2'],
         ['input'=>'count_vowels("aeiou")','expected'=>'5'],
         ['input'=>'count_vowels("xyz")','expected'=>'0']
     ]],
    ['id'=>9,'title'=>'Max in Array','language'=>'python','difficulty'=>'easy','time_limit'=>60,
     'description'=>'Buat fungsi find_max(lst) yang mengembalikan nilai terbesar dalam list.',
     'starter_code'=>"def find_max(lst):\n    # tulis kode di sini\n    pass",
     'test_cases'=>[
         ['input'=>'find_max([1, 5, 3])','expected'=>'5'],
         ['input'=>'find_max([-1, -5, -3])','expected'=>'-1'],
         ['input'=>'find_max([42])','expected'=>'42']
     ]],
    ['id'=>10,'title'=>'isPrime','language'=>'javascript','difficulty'=>'medium','time_limit'=>90,
     'description'=>'Buat fungsi isPrime(n) yang mengembalikan "true" jika n adalah bilangan prima, "false" jika bukan.',
     'starter_code'=>"function isPrime(n) {\n    // tulis kode di sini\n}",
     'test_cases'=>[
         ['input'=>'isPrime(7)','expected'=>'true'],
         ['input'=>'isPrime(4)','expected'=>'false'],
         ['input'=>'isPrime(2)','expected'=>'true'],
         ['input'=>'isPrime(1)','expected'=>'false']
     ]]
];

$lang = $_GET['language'] ?? null;
if ($lang) {
    $filtered = array_values(array_filter($challenges, fn($c) => $c['language'] === $lang));
} else {
    $filtered = $challenges;
}

if (empty($filtered)) {
    jsonResponse(false, 'Challenge tidak ditemukan.');
}

$challenge = $filtered[array_rand($filtered)];
jsonResponse(true, 'OK', ['challenge' => $challenge]);
