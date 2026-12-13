<?php
include 'db.php';

$sql = "SELECT * FROM branches ORDER BY id ASC";
$result = $conn->query($sql);
$data = array();

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data[] = array(
            "id" => (int)$row["id"],
            "name" => $row["name"],
            "address" => $row["address"],
            "openHours" => $row["open_hours"],
            "phone" => $row["phone"],
            "lat" => (float)$row["lat"],
            "lon" => (float)$row["lon"]
        );
    }
}

echo json_encode($data);
$conn->close();
?>
