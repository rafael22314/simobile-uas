<?php
include 'db.php';

extract($_POST);

$name = isset($name) ? $name : '';
$category = isset($category) ? $category : 'Sembako';
$buy_price = isset($buy_price) ? (int)$buy_price : 0;
$sell_price = isset($sell_price) ? (int)$sell_price : 0;
$stock = isset($stock) ? (int)$stock : 0;
$image_url = isset($image_url) ? $image_url : '';

if (trim($name) === '') {
    echo json_encode(["result" => "error", "message" => "Nama produk tidak boleh kosong"]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO products (name, category, buy_price, sell_price, stock, image_url, sold_count) VALUES (?, ?, ?, ?, ?, ?, 0)");
$stmt->bind_param("ssiiis", $name, $category, $buy_price, $sell_price, $stock, $image_url);

if ($stmt->execute()) {
    $arr = ["result" => "success", "id" => $conn->insert_id];
} else {
    $arr = ["result" => "error", "message" => "Gagal simpan data produk"];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?>
