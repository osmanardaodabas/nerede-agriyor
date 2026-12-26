/*
 * Uygulamanın giriş noktası.
 * Faz 1'de giriş ekranı ve temel ekran değiştirme bağlantısı kurulur.
 */

import { state, setScreen } from "./state.js";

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
 * Giriş ekranındaki olay dinleyicilerini bağlar.
 */
function initApp() {
  const startBtn = document.getElementById("btn-start");
  const brandHome = document.getElementById("brand-home");
  const trackingBtn = document.getElementById("nav-tracking-btn");

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      showScreen("bolge");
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
