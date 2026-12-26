/*
 * Ekran HTML'lerinin oluşturulması, güncellenmesi ve odak yönetimi.
 * Tüm 5 ekran (Giriş, Bölge, Sorular, Plan, Takip) burada yönetilir.
 */

import { MAX_REGIONS, REGION_LABELS, state } from "./state.js";
import { mountBodySvg, updateBodySvgSelection } from "./govde.js";
import { DURATION_LABELS, PAIN_TYPE_LABELS, formatDuration } from "./plan.js";

/* Inline SVG ikon parçaları (lucide sınıf nitelikleri temizlenmiş) */
export const ICONS = {
  arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-sm" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
  alertTriangle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-sm" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-sm" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
  rotateCcw: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-sm" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`
};

const PAIN_TYPE_OPTIONS = [
  { value: "sertlik", label: "Sertlik", desc: "Kasılma, tutukluk, hareket kısıtı" },
  { value: "zonklama", label: "Zonklama", desc: "Atımlı, dalgalı sızı" },
  { value: "yanma", label: "Yanma", desc: "Isı, batma veya yüzey gerginliği" },
  { value: "uyusma", label: "Uyuşma", desc: "Karıncalanma veya his azalması" }
];

const DURATION_OPTIONS = [
  { value: "1-3-gun", label: "1-3 gün" },
  { value: "1-hafta", label: "1 hafta" },
  { value: "2-4-hafta", label: "2-4 hafta" },
  { value: "6-hafta-plus", label: "6 haftadan fazla" }
];

/**
 * Ekran okuyucuya aria-live üzerinden kısa bilgi duyurur.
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
  void el.offsetWidth;
  el.classList.add("is-shaking");

  window.setTimeout(() => {
    el.classList.remove("is-shaking");
  }, 420);
}

/**
 * HTML çıktılarında güvenli metin kaçışı sağlar.
 */
function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * 2. Bölge seçimi ekranını ilk kez oluşturur ve SVG haritasını bağlar.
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
          <div class="selection-progress" id="selection-progress" aria-hidden="true">
            <span class="selection-progress-cell"></span>
            <span class="selection-progress-cell"></span>
            <span class="selection-progress-cell"></span>
          </div>
          <div id="region-empty-state" class="quick-start-box">
            <p class="quick-start-text">Gövdeden bir bölge seç ya da kısa yolla başla:</p>
            <div class="quick-start-buttons">
              <button type="button" class="btn btn-secondary quick-region-btn" data-quick-region="boyun">Boyun</button>
              <button type="button" class="btn btn-secondary quick-region-btn" data-quick-region="bel-sag">Bel</button>
              <button type="button" class="btn btn-secondary quick-region-btn" data-quick-region="elbilegi-sag">Bilek</button>
            </div>
          </div>
          <ul id="selected-regions-list" class="selected-chips" hidden></ul>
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

  const quickButtons = container.querySelectorAll("[data-quick-region]");
  for (const btn of quickButtons) {
    btn.addEventListener("click", () => {
      handlers.onToggleRegion(btn.dataset.quickRegion);
    });
  }

  updateRegionSelectionUI(handlers.onToggleRegion);
}

/**
 * Bölge seçimi ekranındaki seçili listeyi, sayacı, ilerleme çubuğunu, boş durumu ve SVG vurgusunu günceller.
 */
export function updateRegionSelectionUI(onToggleRegion) {
  const svgHost = document.getElementById("body-svg-host");
  const listEl = document.getElementById("selected-regions-list");
  const emptyStateEl = document.getElementById("region-empty-state");
  const progressEl = document.getElementById("selection-progress");
  const counterEl = document.getElementById("region-counter");
  const warningEl = document.getElementById("region-warning");

  updateBodySvgSelection(svgHost, state.selectedRegions);

  const count = state.selectedRegions.length;

  if (counterEl) {
    counterEl.textContent = `${count} / ${MAX_REGIONS} seçili`;
  }

  if (progressEl) {
    const cells = progressEl.querySelectorAll(".selection-progress-cell");
    cells.forEach((cell, index) => {
      cell.classList.toggle("is-filled", index < count);
    });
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

  if (emptyStateEl) {
    emptyStateEl.hidden = count > 0;
  }

  if (!listEl) {
    return;
  }

  if (count === 0) {
    listEl.innerHTML = "";
    listEl.hidden = true;
    return;
  }

  listEl.hidden = false;

  listEl.innerHTML = state.selectedRegions.map((id) => {
    const label = REGION_LABELS[id];
    return `
      <li class="chip-selected">
        <span>${escapeHtml(label)}</span>
        <button
          type="button"
          class="chip-remove-btn"
          data-remove-region="${id}"
          aria-label="${escapeHtml(label)} seçimini kaldır"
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

  errorEl.textContent = message || "";
  errorEl.hidden = !message;
}

/**
 * 3. Sorular ekranını oluşturur (gerçek ve görünür radio/checkbox alanlarıyla).
 */
export function renderQuestionsScreen(handlers) {
  const container = document.getElementById("screen-sorular");
  if (!container) {
    return;
  }

  const selectedRegionNames = state.selectedRegions
    .map((id) => REGION_LABELS[id])
    .filter(Boolean)
    .join(", ");

  const painTypeMarkup = PAIN_TYPE_OPTIONS.map((opt) => {
    const checked = state.painType === opt.value ? "checked" : "";
    return `
      <label class="chip-radio-label">
        <input type="radio" name="pain-type" value="${opt.value}" ${checked}>
        <span class="chip-radio-text">
          <span class="chip-radio-title">${opt.label}</span>
          <span class="chip-radio-desc">${opt.desc}</span>
        </span>
      </label>
    `;
  }).join("");

  const durationMarkup = DURATION_OPTIONS.map((opt) => {
    const checked = state.duration === opt.value ? "checked" : "";
    return `
      <label class="chip-radio-label">
        <input type="radio" name="pain-duration" value="${opt.value}" ${checked}>
        <span class="chip-radio-title">${opt.label}</span>
      </label>
    `;
  }).join("");

  container.innerHTML = `
    <div class="step-header">
      <div class="step-meta">
        <span>Adım 2 / 2 · Ağrı ayrıntıları</span>
        <span>${escapeHtml(selectedRegionNames || "Bölge seçilmedi")}</span>
      </div>
      <h2 id="questions-title" tabindex="-1">Ağrın nasıl hissediliyor?</h2>
      <p class="step-subtitle">Verdiğin yanıtlar planındaki hareketleri güvenli ve uygun seçmemize yardım eder.</p>
    </div>

    <form id="questions-form" class="questions-layout" novalidate>
      <div class="question-card">
        <fieldset class="question-fieldset" id="pain-type-group" tabindex="-1">
          <legend class="question-legend">Ağrı tipi</legend>
          <p class="question-hint">Sana en yakın olan tek seçeneği işaretle.</p>
          <div class="chip-radio-grid">
            ${painTypeMarkup}
          </div>
        </fieldset>
        <p id="pain-type-error" class="inline-error" role="alert" hidden></p>
      </div>

      <div class="question-card">
        <fieldset class="question-fieldset">
          <legend class="question-legend">Ne zamandır sürüyor?</legend>
          <p class="question-hint">Süre bilgisi hareket yoğunluğunu ayarlar.</p>
          <div class="duration-list">
            ${durationMarkup}
          </div>
        </fieldset>
      </div>

      <div class="question-card">
        <label class="checkbox-row">
          <input type="checkbox" id="input-fever-trauma" ${state.hasFeverOrTrauma ? "checked" : ""}>
          <span class="checkbox-text">
            <span class="checkbox-title">Ateş veya travma sonrası başladı</span>
            <span class="checkbox-desc">Düşme, çarpma, kaza ya da eşlik eden ateş varsa bunu mutlaka işaretle.</span>
          </span>
        </label>
      </div>

      <div>
        <div class="panel-actions">
          <button type="button" class="btn btn-secondary" id="btn-questions-back">
            ${ICONS.arrowLeft}
            <span>Geri</span>
          </button>
          <button type="submit" class="btn btn-primary" id="btn-questions-submit">
            <span>Planımı oluştur</span>
          </button>
        </div>
      </div>
    </form>
  `;

  const form = document.getElementById("questions-form");
  const painInputs = form.querySelectorAll('input[name="pain-type"]');
  const durationInputs = form.querySelectorAll('input[name="pain-duration"]');
  const feverCheckbox = document.getElementById("input-fever-trauma");

  for (const input of painInputs) {
    input.addEventListener("change", () => {
      handlers.onPainTypeChange(input.value);
    });
  }

  for (const input of durationInputs) {
    input.addEventListener("change", () => {
      handlers.onDurationChange(input.value);
    });
  }

  feverCheckbox.addEventListener("change", () => {
    handlers.onFeverTraumaChange(feverCheckbox.checked);
  });

  document.getElementById("btn-questions-back").addEventListener("click", handlers.onBack);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    handlers.onSubmit();
  });
}

/**
 * Ağrı tipi hata mesajını gösterir veya gizler.
 */
export function setPainTypeError(message) {
  const errorEl = document.getElementById("pain-type-error");
  if (!errorEl) {
    return;
  }

  errorEl.textContent = message || "";
  errorEl.hidden = !message;
}

/**
 * Güvenlik bandı HTML'ini üretir.
 */
function buildSafetyBannerMarkup(safety, acknowledged) {
  if (!safety || !safety.hasAnyFlag) {
    return "";
  }

  const dangerClass = safety.severity === "danger" ? "is-danger" : "";

  if (acknowledged) {
    return `
      <div class="safety-banner safety-banner-compact ${dangerClass}" role="note">
        <strong>${escapeHtml(safety.title)}</strong>
        <span> Yine de denemeyi seçtin; ağrı artarsa hemen bırak.</span>
      </div>
    `;
  }

  return `
    <div class="safety-banner ${dangerClass}" role="alert">
      <div class="safety-banner-head">
        ${ICONS.alertTriangle}
        <div>
          <p class="safety-banner-title">${escapeHtml(safety.title)}</p>
          <p class="safety-banner-text">${escapeHtml(safety.message)}</p>
        </div>
      </div>
      <button type="button" class="btn safety-ack-btn" id="btn-safety-ack">
        Yine de dene
      </button>
    </div>
  `;
}

/**
 * 4. Plan ekranını oluşturur. Hareket verisi yüklenemezse yeniden deneme ekranı gösterir.
 */
export function renderPlanScreen(handlers) {
  const container = document.getElementById("screen-plan");
  if (!container) {
    return;
  }

  if (state.movementsError) {
    container.innerHTML = `
      <div class="step-header">
        <h2 id="plan-title" tabindex="-1">Plan oluşturulamadı</h2>
      </div>
      <div class="state-message-box" role="alert">
        <p>${escapeHtml(state.movementsError)}</p>
        <div class="panel-actions">
          <button type="button" class="btn btn-primary" id="btn-retry-movements">Tekrar dene</button>
          <button type="button" class="btn btn-secondary" id="btn-error-home">Girişe dön</button>
        </div>
      </div>
    `;

    document.getElementById("btn-retry-movements").addEventListener("click", handlers.onRetryLoad);
    document.getElementById("btn-error-home").addEventListener("click", handlers.onGoHome);
    return;
  }

  const plan = state.planResult;
  if (!plan || !Array.isArray(plan.items) || plan.items.length === 0) {
    container.innerHTML = `
      <div class="step-header">
        <h2 id="plan-title" tabindex="-1">Plan hazır değil</h2>
      </div>
      <div class="state-message-box">
        <p>Henüz seçim yapmadın. Bölge seçerek başlayabilirsin.</p>
        <button type="button" class="btn btn-primary" id="btn-empty-start">Bölge seç</button>
      </div>
    `;

    document.getElementById("btn-empty-start").addEventListener("click", handlers.onNewPlan);
    return;
  }

  const regionNames = plan.inputSnapshot.selectedRegions
    .map((id) => REGION_LABELS[id])
    .filter(Boolean)
    .join(", ");
  const painLabel = PAIN_TYPE_LABELS[plan.inputSnapshot.painType] || "";
  const durationLabel = DURATION_LABELS[plan.inputSnapshot.duration] || "";
  const bannerMarkup = buildSafetyBannerMarkup(plan.safety, state.safetyAcknowledged);

  const cardsMarkup = plan.items.map((item, index) => {
    const levelText = item.seviye === "nazik" ? "Nazik" : "Orta";
    const stepsMarkup = item.adimlar
      .map((step) => `<li>${escapeHtml(step)}</li>`)
      .join("");
    const replacedNote = item.replacedFrom
      ? `<p class="movement-replaced-note">${escapeHtml(item.replacedFrom)} yerine getirildi</p>`
      : "";

    if (item.skipped) {
      return `
        <article class="movement-card is-skipped" data-card-index="${index}" tabindex="-1">
          <div class="movement-card-head">
            <div>
              <p class="movement-order">Hareket ${index + 1}</p>
              <h3 class="movement-name">${escapeHtml(item.ad)}</h3>
            </div>
            <div class="movement-badges">
              <span class="badge badge-time">Atlandı</span>
            </div>
          </div>
          <p class="skipped-label">Bu hareket için alternatif kalmadı ve toplam süreden düşüldü.</p>
        </article>
      `;
    }

    return `
      <article class="movement-card" data-card-index="${index}" tabindex="-1">
        <div class="movement-card-head">
          <div>
            <p class="movement-order">Hareket ${index + 1}</p>
            <h3 class="movement-name">${escapeHtml(item.ad)}</h3>
          </div>
          <div class="movement-badges">
            <span class="badge badge-time">${item.sure_sn} sn</span>
            <span class="badge badge-level-${item.seviye}">${levelText}</span>
          </div>
        </div>
        ${replacedNote}
        <p class="movement-desc">${escapeHtml(item.tarif)}</p>
        <ol class="movement-steps">
          ${stepsMarkup}
        </ol>
        <div class="movement-card-footer">
          <button
            type="button"
            class="btn-link"
            data-skip-index="${index}"
          >Yapamadım</button>
        </div>
      </article>
    `;
  }).join("");

  const doneBtnText = handlers.todayCompleted ? "Bugün tamamlandı" : "Bugün yaptım";
  const doneBtnClass = handlers.todayCompleted ? "btn btn-secondary" : "btn btn-primary";

  container.innerHTML = `
    <div class="plan-layout">
      <div class="step-header">
        <div class="step-meta">
          <span>Kişisel mikro-hareket planın</span>
          <span>${escapeHtml(regionNames)}</span>
        </div>
        <h2 id="plan-title" tabindex="-1">İşte bugünkü planın</h2>
        <p class="step-subtitle">Ağrı artarsa hareketi hemen durdur. Rahat tempoda nefes almayı unutma.</p>
      </div>

      ${bannerMarkup}

      <div class="plan-summary-bar">
        <div class="plan-duration-badge">
          ${ICONS.clock}
          <span>Toplam süre: <span id="plan-total-time">${formatDuration(plan.totalSeconds)}</span></span>
        </div>
        <div class="plan-summary-meta">
          <span>Tip: <strong>${escapeHtml(painLabel)}</strong></span>
          <span>Süre: <strong>${escapeHtml(durationLabel)}</strong></span>
        </div>
      </div>

      <div class="movement-grid" id="movement-grid">
        ${cardsMarkup}
      </div>

      <div class="plan-actions">
        <button type="button" class="${doneBtnClass}" id="btn-mark-done">
          ${ICONS.check}
          <span>${doneBtnText}</span>
        </button>
        <button type="button" class="btn btn-secondary" id="btn-new-plan">
          ${ICONS.rotateCcw}
          <span>Yeni plan</span>
        </button>
        <button type="button" class="btn btn-ghost" id="btn-plan-back">
          ${ICONS.arrowLeft}
          <span>Geri</span>
        </button>
      </div>
    </div>
  `;

  const ackBtn = document.getElementById("btn-safety-ack");
  if (ackBtn) {
    ackBtn.addEventListener("click", handlers.onAcknowledgeSafety);
  }

  const skipButtons = container.querySelectorAll("[data-skip-index]");
  for (const btn of skipButtons) {
    btn.addEventListener("click", () => {
      if (btn.disabled) {
        return;
      }
      btn.disabled = true;
      const idx = Number(btn.dataset.skipIndex);
      const card = container.querySelector(`[data-card-index="${idx}"]`);
      if (card) {
        card.classList.add("is-fading");
      }
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const delay = prefersReduced ? 0 : 180;
      window.setTimeout(() => {
        handlers.onSkipMovement(idx);
      }, delay);
    });
  }

  document.getElementById("btn-mark-done").addEventListener("click", handlers.onMarkDone);
  document.getElementById("btn-new-plan").addEventListener("click", handlers.onNewPlan);
  document.getElementById("btn-plan-back").addEventListener("click", handlers.onBackToQuestions);
}

/**
 * 5. Takip ekranını oluşturur (7 günlük şerit ve son kayıtlı plan özeti).
 */
export function renderTrackingScreen({ days, lastPlan, onStartNew, onGoBack }) {
  const container = document.getElementById("screen-takip");
  if (!container) {
    return;
  }

  const completedCount = days.filter((day) => day.done).length;
  const todayDone = days.some((day) => day.isToday && day.done);
  const congratsMarkup = todayDone
    ? `<p class="tracking-congrats" role="status">${ICONS.check}<span>Bugünkü 4 dakikanı tamamladın.</span></p>`
    : "";

  const stripMarkup = days.map((day) => {
    const classes = ["day-cell"];
    if (day.isToday) {
      classes.push("is-today");
    }
    if (day.done) {
      classes.push("is-done");
    }
    const statusText = day.done ? "Tamamlandı" : "Boş";
    const icon = day.done ? ICONS.check : "";

    return `
      <li class="${classes.join(" ")}" aria-label="${escapeHtml(day.fullDate)}: ${statusText}">
        <span class="day-label">${escapeHtml(day.label)}</span>
        <span class="day-status-dot" aria-hidden="true">${icon}</span>
      </li>
    `;
  }).join("");

  let lastPlanMarkup = "";
  if (lastPlan && Array.isArray(lastPlan.items) && lastPlan.items.length > 0) {
    const regionText = (lastPlan.regions || [])
      .map((id) => REGION_LABELS[id] || id)
      .join(", ");
    const itemsList = lastPlan.items
      .map((item) => `<li>${escapeHtml(item.ad)} (${item.skipped ? "atlandı" : `${item.sure_sn} sn`})</li>`)
      .join("");

    lastPlanMarkup = `
      <p class="step-subtitle">
        Son plan tarihi: <strong>${escapeHtml(lastPlan.date || "")}</strong> · Bölge: <strong>${escapeHtml(regionText)}</strong>
      </p>
      <ul class="last-plan-list">${itemsList}</ul>
    `;
  } else {
    lastPlanMarkup = `
      <p class="step-subtitle">Henüz kayıtlı bir planın yok. İlk 4 dakikalık planını oluşturup tamamladığında burada görünecek.</p>
    `;
  }

  container.innerHTML = `
    <div class="tracking-layout">
      <div class="step-header">
        <div class="step-meta">
          <span>Son 7 gün</span>
          <span>${completedCount} / 7 gün tamamlandı</span>
        </div>
        <h2 id="tracking-title" tabindex="-1">Hareket takibin</h2>
        <p class="step-subtitle">Verilerin sadece senin tarayıcında saklanır, sunucuya gönderilmez.</p>
      </div>

      ${congratsMarkup}

      <div class="tracking-card">
        <h3>7 günlük şerit</h3>
        <ul class="week-strip" aria-label="Son 7 günlük tamamlama durumu">
          ${stripMarkup}
        </ul>
        ${completedCount === 0 ? `<p class="outcome-text">Henüz işaretli gün yok. Bugünkü planını bitirdiğinde "Bugün yaptım" butonuna bas.</p>` : ""}
      </div>

      <div class="tracking-card">
        <h3>Son planın</h3>
        ${lastPlanMarkup}
      </div>

      <div class="panel-actions">
        <button type="button" class="btn btn-primary" id="btn-tracking-new">Yeni plan oluştur</button>
        <button type="button" class="btn btn-secondary" id="btn-tracking-back">
          ${ICONS.arrowLeft}
          <span>Girişe dön</span>
        </button>
      </div>
    </div>
  `;

  document.getElementById("btn-tracking-new").addEventListener("click", onStartNew);
  document.getElementById("btn-tracking-back").addEventListener("click", onGoBack);
}
