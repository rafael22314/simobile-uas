<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$base64Image = isset($_POST['base64']) ? $_POST['base64'] : '';
$rawName = isset($_POST['name']) ? $_POST['name'] : 'produk';

if ($base64Image === '') {
    echo json_encode(["result" => "fail", "error" => "Data gambar kosong"]);
    exit;
}

// Hapus prefix data URI (contoh: 'data:image/png;base64,') seperti materi Week 10
if (strpos($base64Image, ',') !== false) {
    list($type, $base64Image) = explode(';', $base64Image);
    list(, $base64Image) = explode(',', $base64Image);
}

$imageData = base64_decode($base64Image);

// Bersihkan nama file agar aman di URL
$cleanName = preg_replace('/[^A-Za-z0-9_-]/', '_', strtolower($rawName));
$filename = $cleanName . '_' . time() . '.png';

$savePath = 'images/';
if (!is_dir($savePath)) {
    mkdir($savePath, 0777, true);
}

$saved = file_put_contents($savePath . $filename, $imageData);
if ($saved !== false) {
    echo json_encode(array("result" => "success", "filename" => $filename));
} else {
    echo json_encode(array("result" => "fail", "error" => "Gagal menyimpan file gambar ke folder images/"));
}
?>
