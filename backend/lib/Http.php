<?php
declare(strict_types=1);

// Small helpers for reading the request and writing the JSON answer.
final class Http
{
    // Sends the answer compressed and in one piece, with its length. Without the length it would travel in two parts,
    // and the second one takes another trip to the visitor. It also means the visitor isn't waiting for anything that
    // still runs after this, see register_shutdown_function() in index.php.
    public static function json(mixed $data, int $status = 200): never
    {
        $body = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        header('Vary: Accept-Encoding', false);
        header(sprintf('Server-Timing: total;dur=%.1f', (microtime(true) - $_SERVER['REQUEST_TIME_FLOAT']) * 1000));
        if (str_contains($_SERVER['HTTP_ACCEPT_ENCODING'] ?? '', 'gzip')) {
            $body = gzencode($body);
            header('Content-Encoding: gzip');
        }
        header('Content-Length: ' . strlen($body));
        echo $body;
        while (ob_get_level() > 0) {
            ob_end_flush();
        }
        flush();
        exit;
    }

    // A text from the address, like ?q=batman. Not a list, which ?q[]=batman would be.
    public static function query(string $name, string $default = ''): string
    {
        $value = $_GET[$name] ?? $default;
        return is_string($value) ? $value : throw new ApiError(400, "$name must be one text");
    }

    // The JSON body of a PUT / PATCH request as an array.
    public static function body(): array
    {
        $raw = file_get_contents('php://input');
        if ($raw === false || trim($raw) === '') {
            return [];
        }
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            throw new ApiError(400, 'The request body must be a JSON object');
        }
        return $data;
    }

    // The answers are data for our site and never pages. So a browser may not run anything in them, guess another type or
    // show them in a frame, and it always comes back over https.
    public static function protect(): void
    {
        header('X-Content-Type-Options: nosniff');
        header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
        header('Referrer-Policy: no-referrer');
        header('Strict-Transport-Security: max-age=31536000');
    }

    // CORS: the React site runs on another address (localhost:5173, GitHub Pages), so the browser asks
    // this API for permission first. Only the addresses listed in config.php get it.
    public static function cors(array $allowedOrigins): void
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
            header("Access-Control-Allow-Origin: $origin");
            header("Timing-Allow-Origin: $origin");    // lets our site read how long the server took
            header('Vary: Origin');
            header('Access-Control-Allow-Methods: GET, PUT, PATCH, DELETE, OPTIONS');
            header('Access-Control-Allow-Headers: Authorization, Content-Type, X-Dev-User, ngrok-skip-browser-warning');
            header('Access-Control-Max-Age: 86400');
        }
        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }
}
