<?php
header('Content-Type: application/json');

$dbFile = __DIR__ . '/database.json';

function readDB($file) {
    if (!file_exists($file)) {
        $init = ['users' => [], 'plants' => []];
        file_put_contents($file, json_encode($init, JSON_PRETTY_PRINT));
        return $init;
    }
    $data = json_decode(file_get_contents($file), true);
    if (!is_array($data)) $data = [];
    if (!isset($data['users']) || !is_array($data['users'])) $data['users'] = [];
    if (!isset($data['plants']) || !is_array($data['plants'])) $data['plants'] = [];
    return $data;
}

function writeDB($file, $data) {
    file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT), LOCK_EX);
}

$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents('php://input'), true) ?? [];

// 1. DAFTAR AKUN (REGISTER)
if ($action === 'register' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $nama = trim($input['nama'] ?? '');
    $email = strtolower(trim($input['email'] ?? ''));
    $password = $input['password'] ?? '';

    if (!$nama || !$email || !$password) {
        http_response_code(400);
        echo json_encode(['error' => 'Nama, email, dan password wajib diisi.']);
        exit;
    }

    $db = readDB($dbFile);
    foreach ($db['users'] as $u) {
        if ($u['email'] === $email) {
            http_response_code(400);
            echo json_encode(['error' => 'Email sudah terdaftar.']);
            exit;
        }
    }

    $newUser = [
        'id' => 'u_' . time(),
        'nama' => $nama,
        'email' => $email,
        'password' => password_hash($password, PASSWORD_DEFAULT)
    ];

    $db['users'][] = $newUser;
    writeDB($dbFile, $db);

    echo json_encode([
        'message' => 'Pendaftaran berhasil!',
        'user' => ['id' => $newUser['id'], 'nama' => $newUser['nama'], 'email' => $newUser['email']]
    ]);
    exit;
}

// 2. MASUK AKUN (LOGIN)
if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim($input['email'] ?? ''));
    $password = $input['password'] ?? '';

    $db = readDB($dbFile);
    foreach ($db['users'] as $u) {
        if ($u['email'] === $email && password_verify($password, $u['password'])) {
            echo json_encode([
                'message' => 'Login berhasil!',
                'user' => ['id' => $u['id'], 'nama' => $u['nama'], 'email' => $u['email']]
            ]);
            exit;
        }
    }

    http_response_code(401);
    echo json_encode(['error' => 'Email atau password salah.']);
    exit;
}

// 3. AMBIL DATA TANAMAN MILIK USER
if ($action === 'get_plants' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $userId = $_GET['userId'] ?? '';
    $db = readDB($dbFile);
    $userPlants = array_values(array_filter($db['plants'], function($p) use ($userId) {
        return ($p['userId'] ?? '') === $userId;
    }));
    echo json_encode($userPlants);
    exit;
}

// 4. SIMPAN TANAMAN BARU YANG SEDANG TUMBUH
if ($action === 'add_plant' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    if (empty($input['userId'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Silakan login terlebih dahulu.']);
        exit;
    }

    $db = readDB($dbFile);
    $newPlant = [
        'id' => 'p_' . time() . '_' . rand(100, 999),
        'userId' => $input['userId'],
        'label' => $input['label'] ?? ($input['plantName'] ?? 'Tanaman Kebun'),
        'plantName' => $input['plantName'] ?? ($input['label'] ?? 'Tanaman Kebun'),
        'locationName' => $input['locationName'] ?? ($input['location'] ?? 'Jimbaran, Bali'),
        'location' => $input['location'] ?? ($input['locationName'] ?? 'Jimbaran, Bali'),
        'lat' => $input['lat'] ?? -8.7907,
        'lon' => $input['lon'] ?? 115.1768,
        'cropKey' => $input['cropKey'] ?? 'cabai',
        'startDate' => $input['startDate'] ?? date('Y-m-d'),
        'status' => 'sedang_tumbuh',
        'notes' => $input['notes'] ?? '',
        'tasks' => $input['tasks'] ?? [],
        'createdAt' => date('c')
    ];

    array_unshift($db['plants'], $newPlant);
    writeDB($dbFile, $db);

    echo json_encode($newPlant);
    exit;
}

// 5. UPDATE PROGRES CENTANG TUGAS / CATATAN / STATUS
if ($action === 'update_plant' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $plantId = $input['id'] ?? '';
    $db = readDB($dbFile);

    foreach ($db['plants'] as &$plant) {
        if (($plant['id'] ?? '') === $plantId) {
            if (isset($input['tasks'])) $plant['tasks'] = $input['tasks'];
            if (isset($input['notes'])) $plant['notes'] = $input['notes'];
            if (isset($input['status'])) $plant['status'] = $input['status'];
            writeDB($dbFile, $db);
            echo json_encode($plant);
            exit;
        }
    }

    http_response_code(404);
    echo json_encode(['error' => 'Tanaman tidak ditemukan.']);
    exit;
}

// 6. HAPUS DATA TANAMAN
if ($action === 'delete_plant' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $plantId = $input['id'] ?? '';
    $db = readDB($dbFile);
    $db['plants'] = array_values(array_filter($db['plants'], function($p) use ($plantId) {
        return ($p['id'] ?? '') !== $plantId;
    }));
    writeDB($dbFile, $db);
    echo json_encode(['message' => 'Tanaman dihapus.']);
    exit;
}

http_response_code(404);
echo json_encode(['error' => 'Endpoint tidak ditemukan.']);

// 7. PROXY OPENAI GPT API (MENGHINDARI BLOKIR CORS BROWSER)
if ($action === 'ask_openai' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $apiKey = trim($input['apiKey'] ?? '');
    $systemPrompt = $input['systemInstruction'] ?? 'Kamu adalah asisten AI yang ramah.';
    $userQuestion = $input['question'] ?? '';

    if (!$apiKey || !$userQuestion) {
        http_response_code(400);
        echo json_encode(['error' => 'API Key dan pertanyaan wajib diisi.']);
        exit;
    }

    $ch = curl_init('https://api.openai.com/v1/chat/completions');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $apiKey
        ],
        CURLOPT_POSTFIELDS => json_encode([
            'model' => 'gpt-4o-mini',
            'messages' => [
                ['role' => 'system', 'content' => $systemPrompt],
                ['role' => 'user', 'content' => $userQuestion]
            ],
            'temperature' => 0.7
        ])
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlErr = curl_error($ch);
    curl_close($ch);

    if ($curlErr) {
        http_response_code(500);
        echo json_encode(['error' => 'Koneksi cURL gagal: ' . $curlErr]);
        exit;
    }

    http_response_code($httpCode ?: 200);
    echo $response;
    exit;
}
