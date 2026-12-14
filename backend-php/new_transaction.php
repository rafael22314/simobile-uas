<?php
include 'db.php';

extract($_POST);

$customer_name = isset($customer_name) && trim($customer_name) !== '' ? $customer_name : 'Pelanggan Umum';
$customer_phone = isset($customer_phone) && trim($customer_phone) !== '' ? $customer_phone : '-';
$customer_address = isset($customer_address) && trim($customer_address) !== '' ? $customer_address : '-';
$total_amount = isset($total_amount) ? (int)$total_amount : 0;
$total_profit = isset($total_profit) ? (int)$total_profit : 0;
$items_json = isset($items) ? $items : '[]';
$items_arr = json_decode($items_json, true);

if (!is_array($items_arr) || count($items_arr) === 0) {
    echo json_encode(["result" => "error", "message" => "Keranjang belanja kosong"]);
    exit;
}

// 1. Simpan data pelanggan
$stmtCust = $conn->prepare("INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)");
$stmtCust->bind_param("sss", $customer_name, $customer_phone, $customer_address);
$stmtCust->execute();
$customer_id = $conn->insert_id;
$stmtCust->close();

// 2. Simpan header transaksi
$trx_id = "TRX-" . rand(1000, 9999);
$date_now = date("Y-m-d H:i:s");

$stmtTrx = $conn->prepare("INSERT INTO transactions (id, date, customer_id, total_amount, total_profit) VALUES (?, ?, ?, ?, ?)");
$stmtTrx->bind_param("ssiii", $trx_id, $date_now, $customer_id, $total_amount, $total_profit);

if ($stmtTrx->execute()) {
    $stmtItem = $conn->prepare("INSERT INTO transaction_items (transaction_id, product_id, product_name, category, buy_price, sell_price, qty, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmtStock = $conn->prepare("UPDATE products SET stock = GREATEST(0, stock - ?), sold_count = sold_count + ? WHERE id = ?");

    foreach ($items_arr as $item) {
        $prod_id = (int)$item['product']['id'];
        $prod_name = $item['product']['name'];
        $category = $item['product']['category'];
        $buy_price = (int)$item['product']['buyPrice'];
        $sell_price = (int)$item['product']['sellPrice'];
        $qty = (int)$item['qty'];
        $subtotal = (int)$item['subtotal'];

        $stmtItem->bind_param("sissiiii", $trx_id, $prod_id, $prod_name, $category, $buy_price, $sell_price, $qty, $subtotal);
        $stmtItem->execute();

        $stmtStock->bind_param("iii", $qty, $qty, $prod_id);
        $stmtStock->execute();
    }

    $stmtItem->close();
    $stmtStock->close();

    echo json_encode(["result" => "success", "id" => $trx_id]);
} else {
    echo json_encode(["result" => "error", "message" => "Gagal menyimpan transaksi"]);
}

$stmtTrx->close();
$conn->close();
?>
