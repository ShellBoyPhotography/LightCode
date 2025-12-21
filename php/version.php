<?php
/**
 * Zentrale Versionierung für LightCode.
 *
 * Erkennt Verzeichnisse in der Form:
 *   /v25/r11/p32     = STABLE
 *   /v25/r11/p33b    = BETA
 *   /v25/r11/p34a    = ALPHA
 *
 * und stellt einfache Helper-Funktionen bereit:
 *   lc_scan_builds()
 *   lc_get_latest_stable()
 *   lc_get_all_builds()
 *   lc_get_build_by_path($relPath)
 *   lc_get_build_for_dir(__DIR__)
 *   lc_get_stage_variants($build)
 */

if (!function_exists('lc_compare_build')) {
    function lc_compare_build($a, $b) {
        // Sortierung: erst v, dann r, dann p
        if ($a['v'] != $b['v']) {
            return ($a['v'] < $b['v']) ? -1 : 1;
        }
        if ($a['r'] != $b['r']) {
            return ($a['r'] < $b['r']) ? -1 : 1;
        }
        if ($a['p'] != $b['p']) {
            return ($a['p'] < $b['p']) ? -1 : 1;
        }
        return 0;
    }
}

if (!function_exists('lc_latest_stable_path')) {

    /**
     * Liefert den Pfad (z.B. "v25/r11/p32") der neuesten STABLE-Version
     * oder NULL, wenn keine gefunden wird.
     */
    function lc_latest_stable_path() {
        // /php/version.php -> / (Root)
        $root = dirname(__DIR__);
        $candidates = array();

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

                    // Nur STABLE (kein Buchstabe)
                    if ($letter !== '') {
                        continue;
                    }

                    $candidates[] = array(
                        'v'    => $v,
                        'r'    => $r,
                        'p'    => $p,
                        'path' => basename($vDir) . '/' . basename($rDir) . '/' . basename($pDir),
                    );
                }
            }
        }

        if (empty($candidates)) {
            return null;
        }

        usort($candidates, 'lc_compare_build');

        // letztes Element = höchste v/r/p
        $last = $candidates[count($candidates) - 1];
        return $last['path'];
    }
}
