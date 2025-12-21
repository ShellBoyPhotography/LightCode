<?php
// php/version-api.php
// Liefert eine Liste aller Builds als JSON für das Frontend.

header('Content-Type: application/json; charset=utf-8');

// Root ist eine Ebene über /php
$root   = dirname(__DIR__);
$builds = array();

foreach (glob($root . '/v*') as $vDir) {
    if (!is_dir($vDir)) continue;
    if (!preg_match('~/v(\d+)$~', $vDir, $mV)) continue;
    $v = (int)$mV[1];

    foreach (glob($vDir . '/r*') as $rDir) {
        if (!is_dir($rDir)) continue;
        if (!preg_match('~/r(\d+)$~', $rDir, $mR)) continue;
        $r = (int)$mR[1];

        foreach (glob($rDir . '/p*') as $pDir) {
            if (!is_dir($pDir)) continue;
            if (!preg_match('~/p(\d+)([a-z]?)$~i', $pDir, $mP)) continue;

            $p      = (int)$mP[1];
            $letter = strtolower($mP[2]);
            $stage  = 'stable';
            if ($letter === 'b') {
                $stage = 'beta';
            } elseif ($letter === 'a') {
                $stage = 'alpha';
            }

            $builds[] = array(
                'v'      => $v,
                'r'      => $r,
                'p'      => $p,
                'letter' => $letter,
                'stage'  => $stage,
                'path'   => basename($vDir) . '/' . basename($rDir) . '/' . basename($pDir),
            );
        }
    }
}

echo json_encode($builds);
