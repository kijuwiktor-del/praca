<?php
header("Content-Type: application/json");

// Pobieranie danych z JS
$json = file_get_contents("php://input");
$data = json_decode($json, true);

if (!$data) {
    die(json_encode(["status" => "error", "message" => "Brak danych wejściowych"]));
}

// Twoje dane do bazy
$conn = new mysqli("sql7.freesqldatabase.com", "sql7818606", "a98G6EM8Nr", "sql7818606");

if ($conn->connect_error) {
    die(json_encode(["status" => "error", "message" => "Błąd połączenia: " . $conn->connect_error]));
}

// 1. Zapis sesji
$stmt = $conn->prepare("INSERT INTO sesje (session_id, data_testu, grupa_wiekowa, wynik_calkowity) VALUES (?, ?, ?, ?)");
$stmt->bind_param("sssi", $data['sessionId'], $data['timestamp'], $data['ageGroup'], $data['totalCorrect']);
$stmt->execute();

// 2. Zapis rund
$stmt_r = $conn->prepare("INSERT INTO wyniki_rund (session_id, numer_rundy, poziom, czy_poprawny) VALUES (?, ?, ?, ?)");
foreach ($data['details'] as $r) {
    $corr = $r['isCorrect'] ? 1 : 0;
    $stmt_r->bind_param("sisi", $data['sessionId'], $r['round'], $r['difficulty'], $corr);
    $stmt_r->execute();
}

echo json_encode(["status" => "success"]);
$conn->close();
?>