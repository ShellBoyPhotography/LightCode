<?php
require __DIR__ . '/php/version.php';

$path = lc_latest_stable_path();

if (!$path) {
    http_response_code(500);
    echo "Keine STABLE-Version gefunden. Bitte Deployment prüfen.";
    exit;
}

// z.B. "v25/r11/p32/index.php"
header('Location: ' . $path . '/index.php', true, 302);
exit;
