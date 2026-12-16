<?php
include 'db.php';

// Mengambil data transaksi beserta data pelanggan (Nested JSON)
$sql = "SELECT t.id, t.date, t.total_amount, t.total_profit,
               c.id AS cust_id, c.name AS cust_name, c.phone AS cust_phone, c.address AS cust_address
        FROM transactions t
        LEFT JOIN customers c ON t.customer_id = c.id
        ORDER BY t.date DESC";

$result = $conn->query($sql);
$transactions = array();

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $trxId = $row['id'];

        // Ambil daftar item belanja untuk transaksi ini
        $stmtItems = $conn->prepare("SELECT * FROM transaction_items WHERE transaction_id = ?");
        $stmtItems->bind_param("s", $trxId);
        $stmtItems->execute();
        $resItems = $stmtItems->get_result();

        $items = array();
        if ($resItems && $resItems->num_rows > 0) {
            while ($itemRow = $resItems->fetch_assoc()) {
                $items[] = array(
                    "productId" => (int)$itemRow["product_id"],
                    "productName" => $itemRow["product_name"],
                    "category" => $itemRow["category"],
                    "buyPrice" => (int)$itemRow["buy_price"],
                    "sellPrice" => (int)$itemRow["sell_price"],
                    "qty" => (int)$itemRow["qty"],
                    "subtotal" => (int)$itemRow["subtotal"]
                );
            }
        }
        $stmtItems->close();

        // Susun format Nested JSON (transaksi -> object customer + array items)
        $transactions[] = array(
            "id" => $row["id"],
            "date" => $row["date"],
            "totalAmount" => (int)$row["total_amount"],
            "totalProfit" => (int)$row["total_profit"],
            "customer" => array(
                "id" => (int)$row["cust_id"],
                "name" => $row["cust_name"] ? $row["cust_name"] : "Pelanggan Umum",
                "phone" => $row["cust_phone"] ? $row["cust_phone"] : "-",
                "address" => $row["cust_address"] ? $row["cust_address"] : "-"
            ),
            "items" => $items
        );
    }
}

echo json_encode($transactions);
$conn->close();
?>
