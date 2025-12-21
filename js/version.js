// js/version.js
// Zentrale Version/Stage-Logik für alle LightCode-Builds

(function () {
  var path = window.location.pathname || "";

  // z.B. /v25/r11/p32/ oder /v25/r11/p33b/
  var match = /\/v(\d+)\/r(\d+)\/p(\d+)([a-z]?)/i.exec(path);
  if (!match) {
    return; // keine bekannte Versions-URL
  }

  var v = parseInt(match[1], 10);
  var r = parseInt(match[2], 10);
  var p = parseInt(match[3], 10);
  var letter = (match[4] || "").toLowerCase();

  var stage = "stable";
  if (letter === "b") stage = "beta";
  else if (letter === "a") stage = "alpha";

  var versionLabel = "v" + v + "." + r + " (P" + p + ")";
  var stageText = stage.toUpperCase();

  // 1) Sofort: Badge & Label für aktuelle Version setzen
  var modeToggle = document.getElementById("modeToggle");
  if (modeToggle) {
    var labelEl = modeToggle.querySelector(".mode-label");
    if (labelEl) labelEl.textContent = versionLabel;
  }

  var stageTag = document.querySelector(".stage-tag");
  if (stageTag) {
    stageTag.textContent = stageText;
    stageTag.classList.remove("stage-stable", "stage-beta", "stage-alpha");
    stageTag.classList.add("stage-" + stage);
  }

  // 2) Per PHP-API alle Builds holen und Stable/Beta-Links bauen
  fetch("/php/version-api.php", { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (builds) {
      if (!builds || !builds.length) return;

      var latestStable = null;
      var latestBeta = null;

      for (var i = 0; i < builds.length; i++) {
        var b = builds[i];

        // Nur gleicher Branch v/r
        if (parseInt(b.v, 10) !== v || parseInt(b.r, 10) !== r) continue;

        var bp = parseInt(b.p, 10);
        if (isNaN(bp)) continue;

        if (b.stage === "stable") {
          if (!latestStable || bp > latestStable.p) {
            latestStable = { p: bp, path: b.path };
          }
        } else if (b.stage === "beta") {
          if (!latestBeta || bp > latestBeta.p) {
            latestBeta = { p: bp, path: b.path };
          }
        }
      }

      var stableBtn = document.getElementById("modeStable");
      var betaBtn = document.getElementById("modeBeta");

      // Stable-Button
      if (stableBtn) {
        if (latestStable) {
          stableBtn.href = "/" + latestStable.path + "/";
          stableBtn.style.display = "inline-block";
        } else {
          stableBtn.style.display = "none";
        }
      }

      // Beta-Button
      if (betaBtn) {
        if (latestBeta) {
          betaBtn.href = "/" + latestBeta.path + "/";
          betaBtn.style.display = "inline-block";
        } else {
          betaBtn.style.display = "none";
        }
      }

      // Active-State setzen
      if (stableBtn) stableBtn.classList.remove("active");
      if (betaBtn) betaBtn.classList.remove("active");

      if (stage === "stable" && stableBtn && stableBtn.style.display !== "none") {
        stableBtn.classList.add("active");
      } else if (stage === "beta" && betaBtn && betaBtn.style.display !== "none") {
        betaBtn.classList.add("active");
      }
    })
    .catch(function (err) {
      console.warn("version-api error", err);
    });
})();
