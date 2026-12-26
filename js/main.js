/*
 * Uygulamanın giriş noktası.
 * Faz 2'de bölge seçimi ekranı, inline SVG haritası ve klavye gezinmesi bağlanır.
 */

import { REGION_LABELS, state, setScreen, toggleRegion } from "./state.js";
import { focusFirstRegion } from "./govde.js";
import {
  announce,
  renderRegionScreen,
  setRegionError,
  shakeElement,
  updateRegionSelectionUI
} from "./render.js";

/**
 * Verilen ekranı görünür yapar, diğer ekranları gizler.
 */
function showScreen(screenName) {
  setScreen(screenName);

  const screens = document.querySelectorAll(".screen");
  for (const screenEl of screens) {
    const isTarget = screenEl.id === `screen-${screenName}`;
    screenEl.classList.toggle("is-active", isTarget);
  }
}

/**
 * Bir bölgeye tıklandığında veya klavyeden seçildiğinde çalışır.
 */
function handleToggleRegion(regionId) {
  const result = toggleRegion(regionId);
  const label = REGION_LABELS[regionId];

  setRegionError("");
  updateRegionSelectionUI(handleToggleRegion);

  if (result.action === "added") {
    if (result.removedId) {
      announce(`${label} seçildi. En fazla 3 bölge seçilebilir; ${REGION_LABELS[result.removedId]} çıkarıldı.`);
    } else {
      announce(`${label} seçildi.`);
    }
  } else if (result.action === "removed") {
    announce(`${label} seçimden çıkarıldı.`);
  }
}

/**
 * Bölge seçimi adımından ilerleme denemesi.
 */
function handleRegionNext() {
  if (state.selectedRegions.length === 0) {
    const nextBtn = document.getElementById("btn-region-next");
    const svgHost = document.getElementById("body-svg-host");
    const message = "Devam etmek için en az bir bölge seçmelisin.";

    setRegionError(message);
    shakeElement(nextBtn);
    announce(message);
    focusFirstRegion(svgHost);
    return;
  }

  setRegionError("");
  showScreen("sorular");
}

/**
 * Uygulamayı başlatır ve olay dinleyicilerini bağlar.
 */
function initApp() {
  renderRegionScreen({
    onToggleRegion: handleToggleRegion,
    onBack: () => showScreen("giris"),
    onNext: handleRegionNext
  });

  const startBtn = document.getElementById("btn-start");
  const brandHome = document.getElementById("brand-home");
  const trackingBtn = document.getElementById("nav-tracking-btn");

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      showScreen("bolge");
      const title = document.getElementById("region-title");
      if (title) {
        title.focus();
      }
    });
  }

  if (brandHome) {
    brandHome.addEventListener("click", (event) => {
      event.preventDefault();
      showScreen("giris");
    });
  }

  if (trackingBtn) {
    trackingBtn.addEventListener("click", () => {
      showScreen("takip");
    });
  }

  showScreen(state.currentScreen);
}

initApp();
