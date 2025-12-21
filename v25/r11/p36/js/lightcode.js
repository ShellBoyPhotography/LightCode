// LightCode core JS (with text height slider)

var supportedLangs = ["de","en","fr","es"];
var translations = {};
var currentLang = "de";

function detectBrowserLang() {
  var langs = (navigator.languages && navigator.languages.length)
    ? navigator.languages
    : [navigator.language || navigator.userLanguage || ""];
  var found = "en";
  outer: for (var i = 0; i < langs.length; i++) {
    var raw = langs[i];
    if (!raw) continue;
    var l = raw.toLowerCase();
    for (var j = 0; j < supportedLangs.length; j++) {
      var sup = supportedLangs[j];
      if (l === sup || l.indexOf(sup + "-") === 0) {
        found = sup;
        break outer;
      }
    }
  }
  return found;
}

function applyTranslations(lang) {
  var dict = translations[lang];
  if (!dict) return;
  currentLang = lang;

  var nodes = document.querySelectorAll("[data-i18n]");
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    var key = el.getAttribute("data-i18n");
    if (!key || !dict[key]) continue;
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
      el.placeholder = dict[key];
    } else {
      el.innerHTML = dict[key];
    }
  }

  var langBtns = document.querySelectorAll("#langToggle .lang-btn");
  for (var k = 0; k < langBtns.length; k++) {
    var btn = langBtns[k];
    var bLang = btn.getAttribute("data-lang");
    if (bLang === lang) btn.classList.add("active");
    else btn.classList.remove("active");
  }

  document.documentElement.lang = lang;
}

function loadLanguage(lang) {
  if (supportedLangs.indexOf(lang) === -1) lang = "en";
  if (translations[lang]) {
    applyTranslations(lang);
    try { localStorage.setItem("lightcode_lang", lang); } catch (e) {}
    return;
  }
  fetch("lang/" + lang + ".json", { cache: "no-cache" })
    .then(function(res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function(dict) {
      translations[lang] = dict;
      applyTranslations(lang);
      try { localStorage.setItem("lightcode_lang", lang); } catch (e) {}
    })
    .catch(function(err) {
      console.error("Lang load error", lang, err);
      if (lang !== "en") {
        loadLanguage("en");
      }
    });
}

function getDict() {
  return translations[currentLang] || translations["de"] || {};
}

(function initLanguage() {
  var stored = null;
  try { stored = localStorage.getItem("lightcode_lang"); } catch (e) {}
  var initial = (stored && supportedLangs.indexOf(stored) !== -1) ? stored : detectBrowserLang();
  loadLanguage(initial);
})();

// Attach language button handlers
(function attachLangButtonHandlers() {
  var langBtns = document.querySelectorAll("#langToggle .lang-btn");
  for (var i = 0; i < langBtns.length; i++) {
    (function(btn) {
      btn.addEventListener("click", function() {
        var lang = btn.getAttribute("data-lang") || "de";
        loadLanguage(lang);
      }, false);
    })(langBtns[i]);
  }
})();

// DOM elements
var imageInput = document.getElementById("imageInput");
var stripeWidthRange = document.getElementById("stripeWidth");
var stripeWidthValue = document.getElementById("stripeWidthValue");
var speedRange = document.getElementById("speed");
var speedValue = document.getElementById("speedValue");
var loopCheckbox = document.getElementById("loop");
var startBtn = document.getElementById("startBtn");
var textToPlainBtn = document.getElementById("textToPlainBtn");
var textToBinaryBtn = document.getElementById("textToBinaryBtn");
var textToHexBtn = document.getElementById("textToHexBtn");
var textToBase64Btn = document.getElementById("textToBase64Btn");
var textInput = document.getElementById("textInput");
var groupBlocks = document.getElementById("groupBlocks");
var flipHCheckbox = document.getElementById("flipH");
var flipVCheckbox = document.getElementById("flipV");
var delayEnabledCheckbox = document.getElementById("delayEnabled");
var beepEnabledCheckbox = document.getElementById("beepEnabled");
var lockOrientationCheckbox = document.getElementById("lockOrientation");
var canvasWrapper = document.getElementById("canvasWrapper");
var stripCanvas = document.getElementById("stripCanvas");
var ctx = stripCanvas.getContext("2d");
var statusEl = document.getElementById("status");
var previewCanvas = document.getElementById("previewCanvas");
var previewCtx = previewCanvas.getContext("2d");
var modeToggle = document.getElementById("modeToggle");
var langToggle = document.getElementById("langToggle");
var iosInstallBtn = document.getElementById("iosInstallBtn");
var androidInstallBtn = document.getElementById("androidInstallBtn");
var fontColorPicker = document.getElementById("fontColorPicker");
var fontColorInput = document.getElementById("fontColorInput");
var fontFamilySelect = document.getElementById("fontFamily");
var textSizeRange = document.getElementById("textSize");
var textSizeValue = document.getElementById("textSizeValue");

function readStoredValue(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function storeValue(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {}
}

function updateStripeWidthLabel() {
  if (stripeWidthRange && stripeWidthValue) {
    stripeWidthValue.textContent = stripeWidthRange.value + " px";
  }
}

function updateSpeedLabel() {
  if (speedRange && speedValue) {
    speedValue.textContent = speedRange.value + " ms / Spalte";
  }
}

function updateTextSizeLabel() {
  if (textSizeRange && textSizeValue) {
    textSizeValue.innerHTML = textSizeRange.value + "&nbsp;%";
  }
}

(function restoreStoredSettings() {
  if (textInput) {
    var storedText = readStoredValue("lightcode_text");
    if (storedText !== null) textInput.value = storedText;
  }

  if (fontColorPicker && fontColorInput) {
    var storedColor = readStoredValue("lightcode_font_color");
    if (storedColor) {
      var parsedColor = parseColor(storedColor);
      currentFontColor = parsedColor;
      fontColorPicker.value = parsedColor;
      fontColorInput.value = parsedColor;
    } else {
      currentFontColor = fontColorPicker.value || "#ffffff";
    }
  }

  if (fontFamilySelect) {
    var storedFamily = readStoredValue("lightcode_font_family");
    if (storedFamily && fontFamilySelect.querySelector('option[value="' + storedFamily + '"]')) {
      fontFamilySelect.value = storedFamily;
      currentFontFamily = storedFamily;
    } else {
      currentFontFamily = fontFamilySelect.value || "monospace";
    }
  }

  if (textSizeRange) {
    var storedTextSize = parseInt(readStoredValue("lightcode_text_size"), 10);
    if (!isNaN(storedTextSize) && storedTextSize >= 10 && storedTextSize <= 100) {
      textSizeRange.value = storedTextSize;
    }
    updateTextSizeLabel();
  }

  if (stripeWidthRange) {
    var storedStripeWidth = parseInt(readStoredValue("lightcode_stripe_width"), 10);
    if (!isNaN(storedStripeWidth) && storedStripeWidth >= 2 && storedStripeWidth <= 80) {
      stripeWidthRange.value = storedStripeWidth;
    }
    updateStripeWidthLabel();
  }

  if (speedRange) {
    var storedSpeed = parseInt(readStoredValue("lightcode_speed"), 10);
    if (!isNaN(storedSpeed) && storedSpeed >= 3 && storedSpeed <= 80) {
      speedRange.value = storedSpeed;
    }
    updateSpeedLabel();
  }

  if (groupBlocks) {
    var storedGroupBlocks = readStoredValue("lightcode_group_blocks");
    if (storedGroupBlocks !== null) groupBlocks.checked = storedGroupBlocks === "1";
  }

  if (flipHCheckbox) {
    var storedFlipH = readStoredValue("lightcode_flip_h");
    if (storedFlipH !== null) flipHCheckbox.checked = storedFlipH === "1";
  }

  if (flipVCheckbox) {
    var storedFlipV = readStoredValue("lightcode_flip_v");
    if (storedFlipV !== null) flipVCheckbox.checked = storedFlipV === "1";
  }

  if (delayEnabledCheckbox) {
    var storedDelayEnabled = readStoredValue("lightcode_delay_enabled");
    if (storedDelayEnabled !== null) delayEnabledCheckbox.checked = storedDelayEnabled === "1";
  }

  if (beepEnabledCheckbox) {
    var storedBeepEnabled = readStoredValue("lightcode_beep_enabled");
    if (storedBeepEnabled !== null) beepEnabledCheckbox.checked = storedBeepEnabled === "1";
  }

  if (lockOrientationCheckbox) {
    var storedLockOrientation = readStoredValue("lightcode_lock_orientation");
    if (storedLockOrientation !== null) lockOrientationCheckbox.checked = storedLockOrientation === "1";
  }

  if (loopCheckbox) {
    var storedLoop = readStoredValue("lightcode_loop");
    if (storedLoop !== null) loopCheckbox.checked = storedLoop === "1";
  }
})();

// State
var imgCanvas = null;
var imgCtx = null;
var imgLoaded = false;
var intervalId = null;
var currentX = 0;
var currentFontColor = "#ffffff";
var currentFontFamily = "monospace";
var countdownInterval = null;
var countdownRemaining = 0;
var audioCtx = null;
var waitingForTapToExit = false;

// Text → bytes / code
function textToBytes(str) {
  if (window.TextEncoder) return new TextEncoder().encode(str);
  var utf8 = unescape(encodeURIComponent(str));
  var bytes = new Uint8Array(utf8.length);
  for (var i = 0; i < utf8.length; i++) bytes[i] = utf8.charCodeAt(i);
  return bytes;
}

function textToBinary(str, withSpaces) {
  var bytes = textToBytes(str);
  var parts = [];
  for (var i = 0; i < bytes.length; i++) {
    var b = bytes[i].toString(2);
    while (b.length < 8) b = "0" + b;
    parts.push(b);
  }
  return withSpaces ? parts.join(" ") : parts.join("");
}

function textToHex(str, withSpaces) {
  var bytes = textToBytes(str);
  var parts = [];
  for (var i = 0; i < bytes.length; i++) {
    var h = bytes[i].toString(16).toUpperCase();
    if (h.length < 2) h = "0" + h;
    parts.push(h);
  }
  return withSpaces ? parts.join(" ") : parts.join("");
}

function textToBase64(str, withSpaces) {
  var b64 = btoa(unescape(encodeURIComponent(str)));
  if (!withSpaces) return b64;
  var parts = [];
  for (var i = 0; i < b64.length; i += 4) {
    parts.push(b64.slice(i, i + 4));
  }
  return parts.join(" ");
}

// Color
function rgbToHex(r, g, b) {
  function toHex(v) {
    v = Math.max(0, Math.min(255, v | 0));
    var h = v.toString(16).toUpperCase();
    return h.length === 1 ? "0" + h : h;
  }
  return "#" + toHex(r) + toHex(g) + toHex(b);
}

function parseColor(value) {
  if (!value) return "#ffffff";
  var v = value.trim();
  var rgbMatch = v.match(/^([0-9]{1,3})\s*,\s*([0-9]{1,3})\s*,\s*([0-9]{1,3})$/);
  if (rgbMatch) {
    var r = Math.min(255, parseInt(rgbMatch[1], 10));
    var g = Math.min(255, parseInt(rgbMatch[2], 10));
    var b = Math.min(255, parseInt(rgbMatch[3], 10));
    return rgbToHex(r, g, b);
  }
  if (v.charAt(0) !== "#") v = "#" + v;
  if (/^#([0-9a-fA-F]{6})$/.test(v)) return v.toLowerCase();
  return "#ffffff";
}

// Crop vertical (remove empty rows at top/bottom)
function cropVertical(canvas) {
  var w = canvas.width;
  var h = canvas.height;
  var context = canvas.getContext("2d");
  var imageData = context.getImageData(0, 0, w, h);
  var data = imageData.data;
  var top = 0;
  var bottom = h - 1;
  var found = false;
  var x, y, idx, r, g, b, a;

  for (y = 0; y < h; y++) {
    for (x = 0; x < w; x++) {
      idx = (y * w + x) * 4;
      r = data[idx]; g = data[idx + 1]; b = data[idx + 2]; a = data[idx + 3];
      if (a !== 0 && (r !== 0 || g !== 0 || b !== 0)) { top = y; found = true; break; }
    }
    if (found) break;
  }
  found = false;
  for (y = h - 1; y >= 0; y--) {
    for (x = 0; x < w; x++) {
      idx = (y * w + x) * 4;
      r = data[idx]; g = data[idx + 1]; b = data[idx + 2]; a = data[idx + 3];
      if (a !== 0 && (r !== 0 || g !== 0 || b !== 0)) { bottom = y; found = true; break; }
    }
    if (found) break;
  }
  if (!found || bottom <= top) return canvas;
  var newHeight = bottom - top + 1;
  var newCanvas = document.createElement("canvas");
  newCanvas.width = w;
  newCanvas.height = newHeight;
  var newCtx = newCanvas.getContext("2d");
  newCtx.drawImage(canvas, 0, top, w, newHeight, 0, 0, w, newHeight);
  return newCanvas;
}

// Text height slider helpers
function getTextSizePercent() {
  if (!textSizeRange) return 100;
  var v = parseInt(textSizeRange.value, 10);
  if (isNaN(v)) return 100;
  if (v > 100) v = 100;
  if (v < 10) v = 10;
  return v;
}

function applyTextSizePadding() {
  if (!imgCanvas) return;

  var percent = getTextSizePercent();   // 10 - 100
  if (percent >= 100) {
    // 100% = Originalgröße, kein zusätzliches Scaling
    return;
  }

  var original = imgCanvas;
  var w = original.width;
  var h = original.height;
  if (w <= 0 || h <= 0) return;

  var s = percent / 100;

  // Neue Breite skaliert mit, damit keine fetten schwarzen Balken links/rechts bleiben
  var newW = Math.max(1, Math.round(w * s));
  var newCanvas = document.createElement("canvas");
  newCanvas.width = newW;
  newCanvas.height = h;
  var newCtx = newCanvas.getContext("2d");

  newCtx.fillStyle = "#000";
  newCtx.fillRect(0, 0, newW, h);

  var destW = newW;                      // Text füllt die Breite der neuen Canvas
  var destH = Math.max(1, Math.round(h * s));
  var destX = 0;                         // linksbündig
  var destY = (h - destH) / 2;           // vertikal zentriert

  newCtx.imageSmoothingEnabled = false;
  newCtx.drawImage(original, 0, 0, w, h, destX, destY, destW, destH);

  imgCanvas = newCanvas;
  imgCtx = newCtx;
}

// Fullscreen / orientation
function enterFullscreen() {
  var el = document.documentElement;
  try {
    if (el.requestFullscreen) el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else if (el.msRequestFullscreen) el.msRequestFullscreen();
  } catch (e) {
    console.warn("Fullscreen failed", e);
  }
}

function lockOrientationIfNeeded() {
  if (!lockOrientationCheckbox || !lockOrientationCheckbox.checked) return;
  try {
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock("portrait").catch(function(e) {
        console.warn("Orientation lock failed", e);
      });
    }
  } catch (e) {
    console.warn("Orientation lock failed", e);
  }
}

function unlockOrientationIfPossible() {
  try {
    if (screen.orientation && screen.orientation.unlock) {
      screen.orientation.unlock();
    }
  } catch (e) {
    console.warn("Orientation unlock failed", e);
  }
}

// UI events
if (stripeWidthRange && stripeWidthValue) {
  stripeWidthRange.addEventListener("input", function() {
    updateStripeWidthLabel();
    storeValue("lightcode_stripe_width", stripeWidthRange.value);
  }, false);
}

if (speedRange && speedValue) {
  speedRange.addEventListener("input", function() {
    updateSpeedLabel();
    storeValue("lightcode_speed", speedRange.value);
  }, false);
}

if (textSizeRange && textSizeValue) {
  textSizeRange.addEventListener("input", function() {
    updateTextSizeLabel();
    storeValue("lightcode_text_size", textSizeRange.value);
  }, false);
}

if (textInput) {
  textInput.addEventListener("input", function() {
    storeValue("lightcode_text", textInput.value);
  }, false);
}

if (groupBlocks) {
  groupBlocks.addEventListener("change", function() {
    storeValue("lightcode_group_blocks", groupBlocks.checked ? "1" : "0");
  }, false);
}

if (flipHCheckbox) {
  flipHCheckbox.addEventListener("change", function() {
    storeValue("lightcode_flip_h", flipHCheckbox.checked ? "1" : "0");
    drawPreview();
  }, false);
}

if (flipVCheckbox) {
  flipVCheckbox.addEventListener("change", function() {
    storeValue("lightcode_flip_v", flipVCheckbox.checked ? "1" : "0");
    drawPreview();
  }, false);
}

if (delayEnabledCheckbox) {
  delayEnabledCheckbox.addEventListener("change", function() {
    storeValue("lightcode_delay_enabled", delayEnabledCheckbox.checked ? "1" : "0");
  }, false);
}

if (beepEnabledCheckbox) {
  beepEnabledCheckbox.addEventListener("change", function() {
    storeValue("lightcode_beep_enabled", beepEnabledCheckbox.checked ? "1" : "0");
  }, false);
}

if (lockOrientationCheckbox) {
  lockOrientationCheckbox.addEventListener("change", function() {
    storeValue("lightcode_lock_orientation", lockOrientationCheckbox.checked ? "1" : "0");
  }, false);
}

if (loopCheckbox) {
  loopCheckbox.addEventListener("change", function() {
    storeValue("lightcode_loop", loopCheckbox.checked ? "1" : "0");
  }, false);
}

if (imageInput) {
  imageInput.addEventListener("change", function(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function() {
      var img = new Image();
      img.onload = function() {
        imgCanvas = document.createElement("canvas");
        imgCanvas.width = img.width;
        imgCanvas.height = img.height;
        imgCtx = imgCanvas.getContext("2d");
        imgCtx.drawImage(img, 0, 0);
        imgLoaded = true;
        var dict = getDict();
        statusEl.textContent = dict.status_custom_image || "Status: Eigenes Bild geladen – wird beim Start verwendet.";
        drawPreview();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }, false);
}

if (fontColorPicker && fontColorInput) {
  fontColorPicker.addEventListener("input", function() {
    currentFontColor = fontColorPicker.value;
    fontColorInput.value = currentFontColor;
    storeValue("lightcode_font_color", currentFontColor);
  }, false);

  fontColorInput.addEventListener("change", function() {
    var parsed = parseColor(fontColorInput.value);
    currentFontColor = parsed;
    fontColorPicker.value = parsed;
    fontColorInput.value = parsed;
    storeValue("lightcode_font_color", parsed);
  }, false);
}

if (fontFamilySelect) {
  fontFamilySelect.addEventListener("change", function() {
    currentFontFamily = fontFamilySelect.value || "monospace";
    storeValue("lightcode_font_family", currentFontFamily);
  }, false);
}

if (iosInstallBtn) {
  iosInstallBtn.addEventListener("click", function() {
    var dict = getDict();
    var msg = dict.ios_install_text;
    if (!msg) {
      msg = "Install on iPhone: open this page in Safari, tap the share icon, then Add to Home Screen.";
    }
    alert(msg);
  }, false);
}

if (androidInstallBtn) {
  androidInstallBtn.addEventListener("click", function() {
    var dict = getDict();
    var msg = dict.android_install_text;
    if (!msg) {
      msg = "Install on Android: open this page in Chrome, use the menu and choose Install app or Add to Home Screen.";
    }
    alert(msg);
  }, false);
}

// Code image generation
function createCodeImageFromText(plainText, mode) {
  var dict = getDict();
  var baseText = plainText || "ShellBoy.Photography";
  var useSpaces = groupBlocks && groupBlocks.checked;
  var codeString;
  var label;

  if (mode === "hex") {
    codeString = textToHex(baseText, useSpaces);
    label = dict.btn_text_hex || "Hexbild";
  } else if (mode === "base64") {
    codeString = textToBase64(baseText, useSpaces);
    label = dict.btn_text_base64 || "Base64-Bild";
  } else if (mode === "binary") {
    codeString = textToBinary(baseText, useSpaces);
    label = dict.btn_text_binary || "Binärbild";
  } else {
    codeString = baseText;
    label = dict.btn_text_plain || "Textbild";
  }

  var fontSize = 180;
  var paddingY = 10;
  var paddingX = 20;
  var h = fontSize + paddingY * 2;
  var fontFamily = currentFontFamily || "monospace";
  var fontSpec = fontSize + "px " + fontFamily;

  var tmpCanvas = document.createElement("canvas");
  var tmpCtx = tmpCanvas.getContext("2d");
  tmpCtx.font = fontSpec;
  var textWidth = tmpCtx.measureText(codeString).width;
  var w = Math.ceil(textWidth + paddingX * 2);

  imgCanvas = document.createElement("canvas");
  imgCanvas.width = w;
  imgCanvas.height = h;
  imgCtx = imgCanvas.getContext("2d");
  imgCtx.fillStyle = "#000";
  imgCtx.fillRect(0, 0, w, h);
  imgCtx.fillStyle = currentFontColor || "#fff";
  imgCtx.textBaseline = "top";
  imgCtx.textAlign = "left";
  imgCtx.font = fontSpec;
  imgCtx.fillText(codeString, paddingX, paddingY);

  imgCanvas = cropVertical(imgCanvas);
  imgCtx = imgCanvas.getContext("2d");

  applyTextSizePadding();

  imgLoaded = true;

  var prefix = dict.status_prefix || "Status: ";
  var suffix = dict.status_active || " ist aktiv – wird beim Start verwendet.";
  statusEl.textContent = prefix + label + ' "' + baseText + '"' + suffix;
  drawPreview();
}

if (textToPlainBtn) {
  textToPlainBtn.addEventListener("click", function() {
    var dict = getDict();
    var text = textInput.value.trim();
    storeValue("lightcode_text", textInput.value);
    if (!text) {
      alert(dict.alert_plain_empty || "Bitte gib einen Text ein.");
      return;
    }
    createCodeImageFromText(text, "plain");
  }, false);
}

if (textToBinaryBtn) {
  textToBinaryBtn.addEventListener("click", function() {
    var dict = getDict();
    var text = textInput.value.trim();
    storeValue("lightcode_text", textInput.value);
    if (!text) {
      alert(dict.alert_binary_empty || "Bitte gib einen Text ein, der in Binär umgewandelt werden soll.");
      return;
    }
    createCodeImageFromText(text, "binary");
  }, false);
}

if (textToHexBtn) {
  textToHexBtn.addEventListener("click", function() {
    var dict = getDict();
    var text = textInput.value.trim();
    storeValue("lightcode_text", textInput.value);
    if (!text) {
      alert(dict.alert_hex_empty || "Bitte gib einen Text ein, der in Hex umgewandelt werden soll.");
      return;
    }
    createCodeImageFromText(text, "hex");
  }, false);
}

if (textToBase64Btn) {
  textToBase64Btn.addEventListener("click", function() {
    var dict = getDict();
    var text = textInput.value.trim();
    storeValue("lightcode_text", textInput.value);
    if (!text) {
      alert(dict.alert_base64_empty || "Bitte gib einen Text ein, der in Base64 umgewandelt werden soll.");
      return;
    }
    createCodeImageFromText(text, "base64");
  }, false);
}

// Preview
function drawPreview() {
  if (!imgCanvas || !previewCanvas || !previewCtx) return;

  var flipH = flipHCheckbox && flipHCheckbox.checked;
  var flipV = flipVCheckbox && flipVCheckbox.checked;

  var srcW = imgCanvas.width;
  var srcH = imgCanvas.height;
  if (!srcW || !srcH) return;

  // Feste Zielhöhe für die Vorschau (kannst du bei Bedarf anpassen)
  var targetH = 160; // px
  var scale = targetH / srcH;
  var targetW = Math.round(srcW * scale);

  previewCanvas.width = targetW;
  previewCanvas.height = targetH;

  previewCtx.save();
  previewCtx.imageSmoothingEnabled = false;
  previewCtx.fillStyle = "#000";
  previewCtx.fillRect(0, 0, targetW, targetH);

  // Flip + Scale in einem Rutsch
  previewCtx.translate(flipH ? targetW : 0, flipV ? targetH : 0);
  previewCtx.scale(flipH ? -scale : scale, flipV ? -scale : scale);

  // Originalbild komplett zeichnen
  previewCtx.drawImage(imgCanvas, 0, 0);
  previewCtx.restore();
}

// Fallback image
function ensureImageReady() {
  if (!imgLoaded || !imgCanvas) {
    var fallbackText = (textInput && textInput.value.trim()) || "ShellBoy.Photography";
    createCodeImageFromText(fallbackText, "plain");
  }
}

// Canvas size
function resizeStripCanvas() {
  if (!stripCanvas) return;
  stripCanvas.width = window.innerWidth;
  stripCanvas.height = window.innerHeight;
}

window.addEventListener("resize", function() {
  if (canvasWrapper && canvasWrapper.style.display === "block") resizeStripCanvas();
}, false);

// Draw one column
function drawColumn(x) {
  if (!imgLoaded || !imgCtx || !imgCanvas) return;
  var stripeWidth = parseInt(stripeWidthRange.value, 10);
  var w = stripCanvas.width;
  var h = stripCanvas.height;
  var flipH = flipHCheckbox && flipHCheckbox.checked;
  var flipV = flipVCheckbox && flipVCheckbox.checked;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  var maxX = imgCanvas.width - 1;
  var baseX = Math.max(0, Math.min(maxX, x));
  var srcX = flipH ? (maxX - baseX) : baseX;
  var srcY = 0;
  var srcW = 1;
  var srcH = imgCanvas.height;
  var destW = stripeWidth;
  var destH = h;
  var destX = (w - destW) / 2;
  var destY = 0;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (flipV) {
    ctx.translate(0, h);
    ctx.scale(1, -1);
  }
  ctx.drawImage(imgCanvas, srcX, srcY, srcW, srcH, destX, destY, destW, destH);
  ctx.restore();
}

// Beep / countdown
function beep() {
  if (!beepEnabledCheckbox || !beepEnabledCheckbox.checked) return;
  try {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = 1000;
    gain.gain.value = 0.25;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  } catch (e) {
    console.warn("Beep failed", e);
  }
}

function cancelCountdown() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
}

function startCountdownAndAnimation(delaySeconds) {
  cancelCountdown();
  countdownRemaining = delaySeconds;
  var dict = getDict();
  function updateStatus() {
    var tpl = dict.countdown_status || "Status: Start in {s} Sekunden …";
    statusEl.textContent = tpl.replace("{s}", countdownRemaining);
  }
  updateStatus();
  beep();
  countdownInterval = setInterval(function() {
    countdownRemaining--;
    if (countdownRemaining <= 0) {
      cancelCountdown();
      statusEl.textContent = dict.status_running || "Status: Animation läuft.";
      startAnimation();
    } else {
      updateStatus();
      beep();
    }
  }, 1000);
}

// Start / stop animation
function startAnimation() {
  ensureImageReady();
  waitingForTapToExit = false;
  currentX = 0;
  var speed = parseInt(speedRange.value, 10);
  var loop = loopCheckbox && loopCheckbox.checked;
  if (intervalId) clearInterval(intervalId);
  intervalId = setInterval(function() {
    drawColumn(currentX);
    currentX++;
    if (currentX >= imgCanvas.width) {
      if (loop) {
        currentX = 0;
      } else {
        clearInterval(intervalId);
        intervalId = null;
        waitingForTapToExit = true;
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);
      }
    }
  }, speed);
}

function stopAnimation() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  waitingForTapToExit = false;
  cancelCountdown();
  if (canvasWrapper) canvasWrapper.style.display = "none";
  var controls = document.getElementById("controls");
  if (controls) controls.style.display = "block";
  if (modeToggle) modeToggle.style.display = "inline-flex";
  if (langToggle) langToggle.style.display = "inline-flex";
  unlockOrientationIfPossible();
  var dict = getDict();
  statusEl.textContent = dict.status_ready || "Status: Bereit – Bild/Code kann gestartet werden.";
}

if (startBtn) {
  startBtn.addEventListener("click", function() {
    enterFullscreen();
    cancelCountdown();
    ensureImageReady();
    resizeStripCanvas();
    if (canvasWrapper) canvasWrapper.style.display = "block";
    var controls = document.getElementById("controls");
    if (controls) controls.style.display = "none";
    if (modeToggle) modeToggle.style.display = "none";
    if (langToggle) langToggle.style.display = "none";
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);
    lockOrientationIfNeeded();

    var dict = getDict();
    var useDelay = delayEnabledCheckbox && delayEnabledCheckbox.checked;
    var delaySeconds = 3;
    if (useDelay) {
      statusEl.textContent = dict.status_countdown || "Status: Countdown gestartet …";
      startCountdownAndAnimation(delaySeconds);
    } else {
      statusEl.textContent = dict.status_running || "Status: Animation läuft.";
      startAnimation();
    }
  }, false);
}

window.addEventListener("pagehide", function() {
  cancelCountdown();
  stopAnimation();
}, false);

if (canvasWrapper) {
  canvasWrapper.addEventListener("click", function() {
    stopAnimation();
  }, false);
  canvasWrapper.addEventListener("touchstart", function(e) {
    e.preventDefault();
    stopAnimation();
  }, false);
}
