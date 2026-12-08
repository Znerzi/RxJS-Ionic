<?php
declare(strict_types=1);

final class Response
{
    public static function json(mixed $data, string $message, int $status = 200): never
    {
        http_response_code($status);
        echo json_encode(['success' => true, 'message' => $message, 'data' => $data], JSON_UNESCAPED_UNICODE);
        exit;
    }

    public static function error(string $message, int $status = 400): never
    {
        http_response_code($status);
        echo json_encode(['success' => false, 'message' => $message, 'data' => null], JSON_UNESCAPED_UNICODE);
        exit;
    }
}
