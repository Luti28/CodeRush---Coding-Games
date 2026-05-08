<?php
// ============================================================
// Mock Snippets — 20 snippet kode untuk Typeracer
// ============================================================

$language = $_GET['language'] ?? null;
$snippets = [
    // JavaScript (5)
    ['id'=>1,'language'=>'javascript','difficulty'=>'easy','char_count'=>89,
     'code_content'=>"function greet(name) {\n    return \"Hello, \" + name + \"!\";\n}\nconsole.log(greet(\"World\"));"],
    ['id'=>2,'language'=>'javascript','difficulty'=>'easy','char_count'=>95,
     'code_content'=>"const sum = (a, b) => a + b;\nconst multiply = (a, b) => a * b;\nconsole.log(sum(3, 4));\nconsole.log(multiply(5, 6));"],
    ['id'=>3,'language'=>'javascript','difficulty'=>'medium','char_count'=>130,
     'code_content'=>"function fibonacci(n) {\n    if (n <= 1) return n;\n    return fibonacci(n - 1) + fibonacci(n - 2);\n}\nfor (let i = 0; i < 8; i++) {\n    console.log(fibonacci(i));\n}"],
    ['id'=>4,'language'=>'javascript','difficulty'=>'medium','char_count'=>155,
     'code_content'=>"class Animal {\n    constructor(name) {\n        this.name = name;\n    }\n    speak() {\n        return this.name + \" makes a sound.\";\n    }\n}\nconst dog = new Animal(\"Rex\");\nconsole.log(dog.speak());"],
    ['id'=>5,'language'=>'javascript','difficulty'=>'hard','char_count'=>180,
     'code_content'=>"const quickSort = (arr) => {\n    if (arr.length <= 1) return arr;\n    const pivot = arr[0];\n    const left = arr.filter(x => x < pivot);\n    const right = arr.filter(x => x > pivot);\n    return [...quickSort(left), pivot, ...quickSort(right)];\n};"],

    // Python (5)
    ['id'=>6,'language'=>'python','difficulty'=>'easy','char_count'=>78,
     'code_content'=>"def greet(name):\n    return f\"Hello, {name}!\"\n\nprint(greet(\"World\"))"],
    ['id'=>7,'language'=>'python','difficulty'=>'easy','char_count'=>90,
     'code_content'=>"numbers = [1, 2, 3, 4, 5]\nsquared = [x ** 2 for x in numbers]\nprint(squared)"],
    ['id'=>8,'language'=>'python','difficulty'=>'medium','char_count'=>135,
     'code_content'=>"class Stack:\n    def __init__(self):\n        self.items = []\n\n    def push(self, item):\n        self.items.append(item)\n\n    def pop(self):\n        return self.items.pop()\n\n    def is_empty(self):\n        return len(self.items) == 0"],
    ['id'=>9,'language'=>'python','difficulty'=>'medium','char_count'=>120,
     'code_content'=>"def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1"],
    ['id'=>10,'language'=>'python','difficulty'=>'hard','char_count'=>160,
     'code_content'=>"def merge_sort(arr):\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    left = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    return merge(left, right)\n\ndef merge(left, right):\n    result = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            result.append(left[i])\n            i += 1\n        else:\n            result.append(right[j])\n            j += 1\n    return result + left[i:] + right[j:]"],

    // PHP (5)
    ['id'=>11,'language'=>'php','difficulty'=>'easy','char_count'=>85,
     'code_content'=>"<?php\nfunction add(\$a, \$b) {\n    return \$a + \$b;\n}\necho add(10, 20);\n?>"],
    ['id'=>12,'language'=>'php','difficulty'=>'easy','char_count'=>100,
     'code_content'=>"<?php\n\$fruits = [\"apple\", \"banana\", \"cherry\"];\nforeach (\$fruits as \$fruit) {\n    echo \$fruit . \"\\n\";\n}\n?>"],
    ['id'=>13,'language'=>'php','difficulty'=>'medium','char_count'=>140,
     'code_content'=>"<?php\nclass User {\n    public \$name;\n    public \$email;\n\n    public function __construct(\$name, \$email) {\n        \$this->name = \$name;\n        \$this->email = \$email;\n    }\n\n    public function greet() {\n        return \"Hi, \" . \$this->name;\n    }\n}\n?>"],
    ['id'=>14,'language'=>'php','difficulty'=>'medium','char_count'=>115,
     'code_content'=>"<?php\nfunction isPalindrome(\$str) {\n    \$str = strtolower(\$str);\n    return \$str === strrev(\$str);\n}\necho isPalindrome(\"racecar\") ? \"Yes\" : \"No\";\n?>"],
    ['id'=>15,'language'=>'php','difficulty'=>'hard','char_count'=>170,
     'code_content'=>"<?php\nfunction flatten(\$arr) {\n    \$result = [];\n    array_walk_recursive(\$arr, function(\$val) use (&\$result) {\n        \$result[] = \$val;\n    });\n    return \$result;\n}\n\$nested = [1, [2, 3], [4, [5, 6]]];\nprint_r(flatten(\$nested));\n?>"],

    // HTML (5)
    ['id'=>16,'language'=>'html','difficulty'=>'easy','char_count'=>107,
     'code_content'=>"<!DOCTYPE html>\n<html>\n<head>\n    <title>My Page</title>\n</head>\n<body>\n    <h1>Hello World</h1>\n    <p>Welcome to CodeRush</p>\n</body>\n</html>"],
    ['id'=>17,'language'=>'html','difficulty'=>'easy','char_count'=>131,
     'code_content'=>"<div class=\"container\">\n    <header>\n        <nav>\n            <ul>\n                <li><a href=\"#\">Home</a></li>\n                <li><a href=\"#\">About</a></li>\n            </ul>\n        </nav>\n    </header>\n</div>"],
    ['id'=>18,'language'=>'html','difficulty'=>'medium','char_count'=>145,
     'code_content'=>"<form action=\"/submit\" method=\"POST\">\n    <label for=\"email\">Email:</label>\n    <input type=\"email\" id=\"email\" name=\"email\" required>\n    <label for=\"pass\">Password:</label>\n    <input type=\"password\" id=\"pass\" name=\"pass\">\n    <button type=\"submit\">Login</button>\n</form>"],
    ['id'=>19,'language'=>'html','difficulty'=>'medium','char_count'=>160,
     'code_content'=>"<table>\n    <thead>\n        <tr>\n            <th>Name</th>\n            <th>Age</th>\n            <th>City</th>\n        </tr>\n    </thead>\n    <tbody>\n        <tr>\n            <td>Alice</td>\n            <td>25</td>\n            <td>Jakarta</td>\n        </tr>\n    </tbody>\n</table>"],
    ['id'=>20,'language'=>'html','difficulty'=>'hard','char_count'=>200,
     'code_content'=>"<section class=\"hero\">\n    <div class=\"overlay\"></div>\n    <div class=\"content\">\n        <h1>Welcome to CodeRush</h1>\n        <p>Master your coding speed</p>\n        <a href=\"#play\" class=\"btn\">Start Playing</a>\n    </div>\n    <style>\n        .hero { position: relative; }\n        .overlay { background: rgba(0,0,0,0.5); }\n    </style>\n</section>"]
];

// Filter by language jika ada parameter
if ($language) {
    $filtered = array_values(array_filter($snippets, fn($s) => $s['language'] === $language));
} else {
    $filtered = $snippets;
}

if (empty($filtered)) {
    jsonResponse(false, 'Snippet tidak ditemukan.');
}

// Return random snippet
$snippet = $filtered[array_rand($filtered)];
jsonResponse(true, 'OK', ['snippet' => $snippet]);
