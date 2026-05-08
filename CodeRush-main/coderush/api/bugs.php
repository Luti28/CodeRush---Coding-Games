<?php
// ============================================================
// Mock Bug Challenges — 15 bug challenge untuk Find the Bug
// ============================================================

$bugs = [
    // JavaScript bugs
    ['id'=>1,'language'=>'javascript','difficulty'=>'easy',
     'buggy_code'=>"function add(a, b) {\n    return a - b;\n}",
     'correct_line'=>2,'correct_fix'=>"    return a + b;",
     'hint'=>'Perhatikan operator aritmatika yang digunakan.',
     'explanation'=>'Operator - seharusnya + untuk fungsi penjumlahan.'],

    ['id'=>2,'language'=>'javascript','difficulty'=>'easy',
     'buggy_code'=>"function isEven(n) {\n    return n % 2 === 1;\n}",
     'correct_line'=>2,'correct_fix'=>"    return n % 2 === 0;",
     'hint'=>'Apa hasil modulo untuk bilangan genap?',
     'explanation'=>'Bilangan genap menghasilkan sisa 0 saat dibagi 2, bukan 1.'],

    ['id'=>3,'language'=>'javascript','difficulty'=>'medium',
     'buggy_code'=>"function factorial(n) {\n    if (n === 0) return 0;\n    return n * factorial(n - 1);\n}",
     'correct_line'=>2,'correct_fix'=>"    if (n === 0) return 1;",
     'hint'=>'Apa nilai factorial dari 0?',
     'explanation'=>'Factorial dari 0 adalah 1, bukan 0.'],

    ['id'=>4,'language'=>'javascript','difficulty'=>'medium',
     'buggy_code'=>"const arr = [1, 2, 3, 4, 5];\nfor (let i = 0; i <= arr.length; i++) {\n    console.log(arr[i]);\n}",
     'correct_line'=>2,'correct_fix'=>"for (let i = 0; i < arr.length; i++) {",
     'hint'=>'Perhatikan kondisi loop-nya.',
     'explanation'=>'Menggunakan <= menyebabkan akses index di luar array (off-by-one error).'],

    ['id'=>5,'language'=>'javascript','difficulty'=>'hard',
     'buggy_code'=>"function reverseString(str) {\n    let result = \"\";\n    for (let i = str.length; i >= 0; i--) {\n        result += str[i];\n    }\n    return result;\n}",
     'correct_line'=>3,'correct_fix'=>"    for (let i = str.length - 1; i >= 0; i--) {",
     'hint'=>'Index string dimulai dari mana?',
     'explanation'=>'Index dimulai dari 0, jadi karakter terakhir ada di str.length - 1.'],

    // Python bugs
    ['id'=>6,'language'=>'python','difficulty'=>'easy',
     'buggy_code'=>"def multiply(a, b):\n    return a + b",
     'correct_line'=>2,'correct_fix'=>"    return a * b",
     'hint'=>'Fungsi ini seharusnya mengalikan, bukan menambah.',
     'explanation'=>'Operator + harus diganti * untuk perkalian.'],

    ['id'=>7,'language'=>'python','difficulty'=>'easy',
     'buggy_code'=>"def greet(name):\n    return \"Hello, \" + Name",
     'correct_line'=>2,'correct_fix'=>"    return \"Hello, \" + name",
     'hint'=>'Python bersifat case-sensitive.',
     'explanation'=>'Variable name ditulis dengan huruf kecil, bukan Name (huruf besar).'],

    ['id'=>8,'language'=>'python','difficulty'=>'medium',
     'buggy_code'=>"def find_max(numbers):\n    max_val = 0\n    for n in numbers:\n        if n > max_val:\n            max_val = n\n    return max_val",
     'correct_line'=>2,'correct_fix'=>"    max_val = float(\"-inf\")",
     'hint'=>'Bagaimana jika semua angka negatif?',
     'explanation'=>'Inisialisasi dengan 0 akan gagal jika semua angka negatif. Gunakan negative infinity.'],

    ['id'=>9,'language'=>'python','difficulty'=>'medium',
     'buggy_code'=>"def count_vowels(text):\n    vowels = \"aeiou\"\n    count = 0\n    for char in text:\n        if char in vowels:\n            count += 1\n        return count",
     'correct_line'=>7,'correct_fix'=>"    return count",
     'hint'=>'Perhatikan indentasi return statement.',
     'explanation'=>'Return berada di dalam loop, seharusnya di luar loop agar semua karakter dihitung.'],

    ['id'=>10,'language'=>'python','difficulty'=>'hard',
     'buggy_code'=>"def flatten(lst):\n    result = []\n    for item in lst:\n        if type(item) == list:\n            result.append(flatten(item))\n        else:\n            result.append(item)\n    return result",
     'correct_line'=>5,'correct_fix'=>"            result.extend(flatten(item))",
     'hint'=>'append vs extend — apa bedanya?',
     'explanation'=>'append menambahkan list sebagai satu elemen, extend menambahkan elemen-elemennya.'],

    // PHP bugs
    ['id'=>11,'language'=>'php','difficulty'=>'easy',
     'buggy_code'=>"<?php\nfunction double(\$n) {\n    return \$n * 3;\n}\necho double(5);\n?>",
     'correct_line'=>3,'correct_fix'=>"    return \$n * 2;",
     'hint'=>'Fungsi double seharusnya menghasilkan nilai dua kali lipat.',
     'explanation'=>'Mengalikan dengan 3 bukan double, seharusnya * 2.'],

    ['id'=>12,'language'=>'php','difficulty'=>'medium',
     'buggy_code'=>"<?php\n\$arr = [1, 2, 3, 4, 5];\n\$sum = 0;\nfor (\$i = 1; \$i <= count(\$arr); \$i++) {\n    \$sum += \$arr[\$i];\n}\necho \$sum;\n?>",
     'correct_line'=>4,'correct_fix'=>"for (\$i = 0; \$i < count(\$arr); \$i++) {",
     'hint'=>'Array di PHP dimulai dari index berapa?',
     'explanation'=>'Array dimulai dari index 0, dan kondisi harus < count bukan <=.'],

    // HTML bugs
    ['id'=>13,'language'=>'html','difficulty'=>'easy',
     'buggy_code'=>"<html>\n<body>\n    <h1>Hello World</h2>\n    <p>Welcome</p>\n</body>\n</html>",
     'correct_line'=>3,'correct_fix'=>"    <h1>Hello World</h1>",
     'hint'=>'Perhatikan tag penutup heading.',
     'explanation'=>'Tag pembuka h1 harus ditutup dengan </h1>, bukan </h2>.'],

    ['id'=>14,'language'=>'html','difficulty'=>'easy',
     'buggy_code'=>"<ul>\n    <li>Item 1</li>\n    <li>Item 2</li>\n    <li>Item 3</ol>\n</ul>",
     'correct_line'=>4,'correct_fix'=>"    <li>Item 3</li>",
     'hint'=>'Perhatikan tag penutup list item terakhir.',
     'explanation'=>'Tag penutup </ol> salah, seharusnya </li>.'],

    ['id'=>15,'language'=>'html','difficulty'=>'medium',
     'buggy_code'=>"<a href=\"https://example.com\">Click here</button>\n<img src=\"photo.jpg\">\n<input type=\"text\" value=\"hello\">",
     'correct_line'=>1,'correct_fix'=>"<a href=\"https://example.com\">Click here</a>",
     'hint'=>'Tag penutup harus sesuai dengan tag pembuka.',
     'explanation'=>'Tag <a> harus ditutup dengan </a>, bukan </button>.']
];

// Return 5 random bugs untuk satu sesi game
shuffle($bugs);
$selected = array_slice($bugs, 0, 5);

// Re-index
$selected = array_values($selected);

jsonResponse(true, 'OK', ['challenges' => $selected]);
