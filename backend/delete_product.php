<?php
include 'db.php';

extract($_POST);

$id = isset($id) ? (int)$id : 0;

$stmt = $conn->prepare("DELETE FROM products WHERE id=?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    $arr = ["result" => "success"];
} else {
    $arr = ["result" => "error", "message" => "Gagal menghapus data produk"];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?>
