<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://localhost:4200');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/../src/Response.php';
require_once __DIR__ . '/../src/Database.php';
require_once __DIR__ . '/../src/ProductRepository.php';
require_once __DIR__ . '/../src/ProductController.php';

try {
    $config = require __DIR__ . '/../config/database.php';
    $database = new Database($config);
    $controller = new ProductController(new ProductRepository($database->connection()));
    $method = $_SERVER['REQUEST_METHOD'];
    $id = isset($_GET['id']) ? filter_var($_GET['id'], FILTER_VALIDATE_INT) : null;
    $body = json_decode(file_get_contents('php://input'), true) ?? [];

    if ($method === 'GET' && $id) $controller->show($id);
    if ($method === 'GET') $controller->index(trim((string) ($_GET['search'] ?? '')));
    if ($method === 'POST') $controller->store($body);
    if (!$id) Response::error('A valid product id is required.', 400);
    if ($method === 'PUT') $controller->update($id, $body);
    if ($method === 'DELETE') $controller->destroy($id);
    Response::error('Method not allowed.', 405);
} catch (PDOException $exception) {
    error_log($exception->getMessage());
    Response::error('Database connection or query failed. Check backend/config/database.php.', 500);
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    Response::error('Unexpected server error.', 500);
}
