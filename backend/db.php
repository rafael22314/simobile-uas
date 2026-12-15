<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$servername = "localhost";
$username = "hybrid_160424058";
$password = "ubaya";
$dbname = "hybrid_160424058";

// Jika menjalankan di XAMPP localhost, ubah menjadi:
// $servername = "localhost";
// $username = "root";
// $password = "";
// $dbname = "simobile_db";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["result" => "error", "message" => "Koneksi database gagal: " . $conn->connect_error]);
    exit;
}
?>
