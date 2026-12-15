<?php
include 'db.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

$stmt = $conn->prepare("SELECT * FROM products WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result && $result->num_rows > 0) {
    $row = $result->fetch_assoc();
    $data = array(
        "id" => (int)$row["id"],
        "name" => $row["name"],
        "category" => $row["category"],
        "buyPrice" => (int)$row["buy_price"],
        "sellPrice" => (int)$row["sell_price"],
        "stock" => (int)$row["stock"],
        "imageUrl" => $row["image_url"],
        "soldCount" => (int)$row["sold_count"]
    );
    echo json_encode($data);
} else {
    http_response_code(404);
    echo json_encode(["result" => "error", "message" => "Produk tidak ditemukan"]);
}

$stmt->close();
$conn->close();
?>
