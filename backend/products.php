<?php
include 'db.php';

$sql = "SELECT * FROM products ORDER BY id ASC";
$result = $conn->query($sql);
$data = array();

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data[] = array(
            "id" => (int)$row["id"],
            "name" => $row["name"],
            "category" => $row["category"],
            "buyPrice" => (int)$row["buy_price"],
            "sellPrice" => (int)$row["sell_price"],
            "stock" => (int)$row["stock"],
            "imageUrl" => $row["image_url"],
            "soldCount" => (int)$row["sold_count"]
        );
    }
}

echo json_encode($data);
$conn->close();
?>
