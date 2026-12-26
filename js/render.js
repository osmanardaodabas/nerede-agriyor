/*
 * Ekran HTML'lerinin oluşturulması, güncellenmesi ve odak yönetimi.
 * Faz 2'de bölge seçimi ekranı aktiftir; diğer ekranlar sonraki fazlarda eklenir.
 */

import { MAX_REGIONS, REGION_LABELS, state } from "./state.js";
import { mountBodySvg, updateBodySvgSelection } from "./govde.js";

/* Inline SVG ikon parçaları (lucide sınıf nitelikleri temizlenmiş) */
export const ICONS = {
  arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-sm" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
  alertTriangle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-sm" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-sm" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
  printer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-sm" aria-hidden="true"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>`,
  rotateCcw: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-sm" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`
};

/**
 * Ekran okuyucuya aria-live üzerinden kısa bilgi duyurur.
 * Aynı metin art arda duyurulursa yeniden tetiklemek için önce temizler.
 */
export function announce(message) {
  const announcer = document.getElementById("aria-announcer");
  if (!announcer) {
    return;
  }

  announcer.textContent = "";
  window.setTimeout(() => {
    announcer.textContent = message;
  }, 30);
}

/**
 * Hata doğrulamasında butonu 400ms titretir.
 */
export function shakeElement(el) {
  if (!el) {
    return;
  }

  el.classList.remove("is-shaking");
  // Yeniden animasyon başlatmak için tarayıcının layout okumasını tetikle
  void el.offsetWidth;
  el.classList.add("is-shaking");

  window.setTimeout(() => {
    el.classList.remove("is-shaking");
  }, 420);
}

/**
 * Bölge seçimi ekranını ilk kez oluşturur ve SVG haritasını bağlar.
 */
export function renderRegionScreen(handlers) {
  const container = document.getElementById("screen-bolge");
  if (!container) {
    return;
  }

  container.innerHTML = `
    <div class="step-header">
      <div class="step-meta">
        <span>Adım 1 / 2 · Bölge seçimi</span>
        <span id="region-counter">0 / ${MAX_REGIONS} seçili</span>
      </div>
      <h2 id="region-title" tabindex="-1">Nerede ağrı hissediyorsun?</h2>
      <p class="step-subtitle">Silüet üzerinde ağrıyan bölgeye tıkla veya klavyeyle Tab + Enter kullan.</p>
    </div>

    <div class="region-layout">
      <div class="body-panel">
        <div id="body-svg-host" class="body-svg-host"></div>
        <p class="body-caption">Önden görünüm: görüntünün sol tarafı senin sağ tarafındır.</p>
      </div>

      <div class="side-panel">
        <div class="selected-box">
          <p class="selected-box-title">Seçtiğin bölgeler (en fazla ${MAX_REGIONS})</p>
          <ul id="selected-regions-list" class="selected-chips"></ul>
          <p id="region-warning" class="inline-warning" hidden></p>
        </div>

        <div>
          <div class="panel-actions">
            <button type="button" class="btn btn-secondary" id="btn-region-back">
              ${ICONS.arrowLeft}
              <span>Geri</span>
            </button>
            <button type="button" class="btn btn-primary" id="btn-region-next">
              <span>Devam</span>
            </button>
          </div>
          <p id="region-error" class="inline-error" role="alert" hidden></p>
        </div>
      </div>
    </div>
  `;

  const svgHost = document.getElementById("body-svg-host");
  mountBodySvg(svgHost, state.selectedRegions, handlers.onToggleRegion);

  document.getElementById("btn-region-back").addEventListener("click", handlers.onBack);
  document.getElementById("btn-region-next").addEventListener("click", handlers.onNext);

  updateRegionSelectionUI(handlers.onToggleRegion);
}

/**
 * Bölge seçimi ekranındaki seçili listeyi, sayacı, uyarıyı ve SVG vurgusunu günceller.
 */
export function updateRegionSelectionUI(onToggleRegion) {
  const svgHost = document.getElementById("body-svg-host");
  const listEl = document.getElementById("selected-regions-list");
  const counterEl = document.getElementById("region-counter");
  const warningEl = document.getElementById("region-warning");

  updateBodySvgSelection(svgHost, state.selectedRegions);

  if (counterEl) {
    counterEl.textContent = `${state.selectedRegions.length} / ${MAX_REGIONS} seçili`;
  }

  if (warningEl) {
    if (state.regionWarning) {
      warningEl.textContent = state.regionWarning;
      warningEl.hidden = false;
    } else {
      warningEl.textContent = "";
      warningEl.hidden = true;
    }
  }

  if (!listEl) {
    return;
  }

  if (state.selectedRegions.length === 0) {
    listEl.innerHTML = `<li class="selected-empty">Henüz bölge seçmedin.</li>`;
    return;
  }

  listEl.innerHTML = state.selectedRegions.map((id) => {
    const label = REGION_LABELS[id];
    return `
      <li class="chip-selected">
        <span>${label}</span>
        <button
          type="button"
          class="chip-remove-btn"
          data-remove-region="${id}"
          aria-label="${label} seçimini kaldır"
        >&times;</button>
      </li>
    `;
  }).join("");

  const removeButtons = listEl.querySelectorAll("[data-remove-region]");
  for (const btn of removeButtons) {
    btn.addEventListener("click", () => {
      onToggleRegion(btn.dataset.removeRegion);
    });
  }
}

/**
 * Bölge seçimi hata mesajını gösterir veya temizler.
 */
export function setRegionError(message) {
  const errorEl = document.getElementById("region-error");
  if (!errorEl) {
    return;
  }

  if (message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
}
