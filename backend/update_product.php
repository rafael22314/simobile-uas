<?php
include 'db.php';

extract($_POST);

$id = isset($id) ? (int)$id : 0;
$name = isset($name) ? $name : '';
$category = isset($category) ? $category : 'Sembako';
$buy_price = isset($buy_price) ? (int)$buy_price : 0;
$sell_price = isset($sell_price) ? (int)$sell_price : 0;
$stock = isset($stock) ? (int)$stock : 0;
$image_url = isset($image_url) ? $image_url : '';

$stmt = $conn->prepare("UPDATE products SET name=?, category=?, buy_price=?, sell_price=?, stock=?, image_url=? WHERE id=?");
$stmt->bind_param("ssiiisi", $name, $category, $buy_price, $sell_price, $stock, $image_url, $id);

if ($stmt->execute()) {
    $arr = ["result" => "success"];
} else {
    $arr = ["result" => "error", "message" => "Gagal update data produk"];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?>
