<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <title>LightCode – by ShellBoy.Photography</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />

  <!-- iOS / PWA Vollbild-Hinweise -->
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black" />
  <meta name="apple-mobile-web-app-title" content="LightCode" />

  <!-- Android / Chrome Vollbild-Hinweis -->
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="theme-color" content="#000000" />
	
  <link rel="icon" type="image/png" href="/favicon.png" />
  <link rel="apple-touch-icon" href="/favicon.png" />

  <link rel="stylesheet" href="css/lightcode.css" />
</head>
<body>
  <!-- Sprachschalter links -->
  <div id="langToggle">
    <button type="button" class="lang-btn active" data-lang="de">DE</button>
    <button type="button" class="lang-btn" data-lang="en">EN</button>
    <button type="button" class="lang-btn" data-lang="fr">FR</button>
    <button type="button" class="lang-btn" data-lang="es">ES</button>
  </div>

  <!-- Version / Stage rechts (wird von /js/version.js befüllt) -->
  <div id="modeToggle">
    <span class="mode-label">vX.Y (PZ)</span>
    <a href="#" id="modeStable" class="mode-btn mode-stable">Stable</a>
    <a href="#" id="modeBeta" class="mode-btn mode-beta">Beta</a>
  </div>

  <div id="controls">
    <h1>
      <span data-i18n="headline">LightCode</span>
      <span class="stage-tag stage-beta">BETA</span>
    </h1>
    <h2>by <a href="https://www.instagram.com/shellboy.photography" target="_blank" rel="noopener noreferrer"><span class="ig-icon"></span>ShellBoy.Photography</a></h2>

    <p id="introText" data-i18n="intro_text">
      • Handy im <strong>Hochformat</strong> halten und seitlich durchs Bild ziehen<br />
      • Unten Text eingeben → als <strong>Textbild</strong> oder als Binär-/Hex-/Base64-Code-Bild nutzen<br />
      • Optional eigenes Bild laden (helles Motiv auf Schwarz)<br />
      • <strong>Stoppen:</strong> im Lightpainting-Modus einfach auf den Bildschirm tippen
    </p>

    <div id="previewWrapper">
      <small data-i18n="preview_label">
        Vorschau des aktuellen Bildes (1:1, horizontal scrollbar):
      </small>
      <canvas id="previewCanvas"></canvas>
    </div>

    <label for="textInput">
      <span data-i18n="text_input_label">
        Text (UTF-8, inkl. kyrillisch möglich):
      </span>
      <input
        id="textInput"
        type="text"
        placeholder="z.B. ShellBoy.Photography"
        value="ShellBoy.Photography"
      />
    </label>

    <label for="fontColorInput">
      <span data-i18n="font_color_label">Schriftfarbe (Standard: Weiß):</span>
      <div style="display:flex;align-items:center;gap:8px;margin-top:4px;flex-wrap:wrap;">
        <input type="color" id="fontColorPicker" value="#ffffff" />
        <input
          id="fontColorInput"
          type="text"
          placeholder="#FFFFFF oder 0,255,128"
          value="#ffffff"
          style="flex:1;min-width:140px;padding:6px 10px;border-radius:999px;border:1px solid #555;background:#111;color:#fff;box-sizing:border-box;"
        />
      </div>
      <small data-i18n="font_color_hint">Hex (#RRGGBB) oder RGB (z.B. 0,255,128) möglich.</small>
    </label>

    <label for="fontFamily">
      <span data-i18n="font_family_label">Schriftart:</span>
      <select id="fontFamily" style="margin-top:4px;padding:6px 10px;border-radius:999px;border:1px solid #555;background:#111;color:#fff;">
        <option value="monospace">Monospace</option>
        <option value="system-ui">System Sans</option>
        <option value="serif">Serif</option>
      </select>
    </label>

    <!-- Textgrößen-Slider -->
    <label id="textSizeOptions" style="margin-top:10px;">
      <span data-i18n="text_size_label">Texthöhe im Bild:</span>
      <input
        type="range"
        id="textSize"
        min="10"
        max="100"
        value="100"
      />
      <span id="textSizeValue">100&nbsp;%</span>
      <small data-i18n="text_size_hint">
        Regelt, wie viel Prozent der Bildhöhe der Text beim Lightpainting einnimmt (nur für Text-/Codebilder).
      </small>
    </label>

    <div id="binaryOptions">
      <label style="display:flex;align-items:center;gap:6px;margin-top:4px;">
        <input type="checkbox" id="groupBlocks" checked />
        <span data-i18n="group_blocks_label">
          Bei Code-Modi: in Blöcken mit Leerzeichen anzeigen
        </span>
      </label>
      <small data-i18n="group_blocks_hint">
        Ohne Häkchen = durchgehende Kette ohne Leerzeichen (nur für Binär/Hex/Base64 relevant).
      </small>
    </div>

    <div id="mirrorOptions">
      <label style="display:flex;align-items:center;gap:6px;">
        <input type="checkbox" id="flipH" />
        <span data-i18n="flip_h_label">Bild horizontal spiegeln (links ↔ rechts)</span>
      </label>
      <label style="display:flex;align-items:center;gap:6px;">
        <input type="checkbox" id="flipV" />
        <span data-i18n="flip_v_label">Bild vertikal spiegeln (oben ↕ unten)</span>
      </label>
      <small data-i18n="flip_hint">
        Wirkt auf Vorschau und Lightpainting-Animation.
      </small>
    </div>

    <div style="margin-top:10px;">
      <button id="textToPlainBtn" type="button" data-i18n="btn_text_plain">
        Text → Textbild
      </button>
      <button id="textToBinaryBtn" type="button" data-i18n="btn_text_binary">
        Text → Binärbild
      </button>
      <button id="textToHexBtn" type="button" data-i18n="btn_text_hex">
        Text → Hexbild
      </button>
      <button id="textToBase64Btn" type="button" data-i18n="btn_text_base64">
        Text → Base64-Bild
      </button>
    </div>

    <label style="margin-top:12px;">
      <span data-i18n="custom_image_label">
        Optional: eigenes Bild (PNG/JPG mit hellem Motiv auf Schwarz):
      </span>
      <input type="file" id="imageInput" accept="image/*" />
    </label>

    <label>
      <span data-i18n="stripe_width_label">
        Streifenbreite (Pixel auf dem Display)
      </span>
      <input type="range" id="stripeWidth" min="2" max="80" value="20" />
      <span id="stripeWidthValue">20 px</span>
    </label>

    <label>
      <span data-i18n="speed_label">
        Geschwindigkeit (Millisekunden pro Spalte)
      </span>
      <input type="range" id="speed" min="3" max="80" value="25" />
      <span id="speedValue">25 ms / Spalte</span><br />
      <small data-i18n="speed_hint">
        Kleiner Wert = schneller, größerer Wert = langsamer.
      </small>
    </label>

    <div id="delayOptions">
      <label style="display:flex;align-items:center;gap:6px;">
        <input type="checkbox" id="delayEnabled" checked />
        <span data-i18n="delay_checkbox_label">3 Sekunden Start-Delay vor der Animation</span>
      </label>
      <label style="display:flex;align-items:center;gap:6px;">
        <input type="checkbox" id="beepEnabled" checked />
        <span data-i18n="beep_checkbox_label">Piepton pro Sekunde im Countdown</span>
      </label>
      <small data-i18n="delay_hint">
        Praktisch für Workshops/Serien, damit alle wissen, wann du losläufst.
      </small>
    </div>

    <div id="rotationOptions">
      <label style="display:flex;align-items:center;gap:6px;">
        <input type="checkbox" id="lockOrientation" />
        <span data-i18n="lock_orientation_label">
          Rotation / Screen-Lock (Hochformat bevorzugen)
        </span>
      </label>
      <small data-i18n="lock_orientation_hint">
        Versucht die Bildschirmorientierung auf Hochformat zu sperren (funktioniert nur in manchen Browsern/als App).
      </small>
    </div>

    <label>
      <input type="checkbox" id="loop" checked />
      <span data-i18n="loop_label">Bild in Endlosschleife wiederholen</span>
    </label>

    <button id="startBtn" type="button" data-i18n="btn_start">
      Start (Lightpainting)
    </button>

    <p id="status" data-i18n="status_initial">
      Status: Noch kein Text-/Codebild gesetzt – nutze einen der „Text → …“-Buttons oder lade ein eigenes Bild.
    </p>

    <div id="installButtons">
      <button id="iosInstallBtn" type="button" data-i18n="btn_ios_install">
        Als App auf iPhone installieren
      </button>
      <button id="androidInstallBtn" type="button" data-i18n="btn_android_install">
        Als App auf Android installieren
      </button>
    </div>

    <p>
      <small data-i18n="tip_hint">
        Tipp: Helligkeit 100 %, Auto-Sperre „Nie“, Kamera 10–20 s Belichtungszeit.
      </small>
    </p>

    <hr style="border:0;border-top:1px solid #333;margin:16px 0 8px 0;" />
    <p style="margin:0;font-size:11px;color:#777;">
      <a href="/about.php" style="color:#777;text-decoration:none;">About</a>
    </p>
  </div>

  <div id="canvasWrapper">
    <canvas id="stripCanvas"></canvas>
  </div>

  <script src="js/lightcode.js"></script>
  <script src="/js/version.js"></script>
</body>
</html>
