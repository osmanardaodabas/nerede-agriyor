/*
 * Uygulamanın giriş noktası.
 * Ekran yönlendirmesi, veri yükleme, URL senaryoları (?s=a / ?s=b) ve olay bağlantıları buradadır.
 */

import { REGION_LABELS, resetSelections, state, setScreen, toggleRegion } from "./state.js";
import { focusFirstRegion } from "./govde.js";
import { buildPlan, calculateTotalSeconds, getAlternativeMovement } from "./plan.js";
import { getLastPlan, getLastSevenDays, isTodayCompleted, markTodayCompleted, saveLastPlan } from "./store.js";
import {
  announce,
  renderPlanScreen,
  renderQuestionsScreen,
  renderRegionScreen,
  renderTrackingScreen,
  setPainTypeError,
  setRegionError,
  shakeElement,
  updateRegionSelectionUI
} from "./render.js";

/* Demo senaryoları (?s=a ve ?s=b) */
const DEMO_SCENARIOS = {
  a: {
    selectedRegions: ["omuz-sag"],
    painType: "sertlik",
    duration: "1-3-gun",
    hasFeverOrTrauma: false
  },
  b: {
    selectedRegions: ["bel-sol"],
    painType: "uyusma",
    duration: "6-hafta-plus",
    hasFeverOrTrauma: false
  }
};

/**
 * Verilen ekranı görünür yapar, diğer ekranları gizler ve isteğe bağlı odağı taşır.
 */
function showScreen(screenName, focusTargetId = null) {
  setScreen(screenName);

  const screens = document.querySelectorAll(".screen");
  for (const screenEl of screens) {
    const isTarget = screenEl.id === `screen-${screenName}`;
    screenEl.classList.toggle("is-active", isTarget);
  }

  if (focusTargetId) {
    window.setTimeout(() => {
      const target = document.getElementById(focusTargetId);
      if (target) {
        target.focus();
      }
    }, 30);
  }
}

/**
 * Hareket verisini JSON dosyasından yükler. Hata olursa kullanıcıya anlaşılır mesaj kaydeder.
 */
async function loadMovements() {
  if (state.movements.length > 0) {
    state.movementsError = null;
    return true;
  }

  try {
    const response = await fetch("data/movements.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("Empty data");
    }
    state.movements = data;
    state.movementsError = null;
    return true;
  } catch {
    state.movementsError = "Hareketler yüklenemedi, tekrar dene.";
    return false;
  }
}

/**
 * Bölge seçimi veya çıkarma işlemi.
 */
function handleToggleRegion(regionId) {
  const result = toggleRegion(regionId);
  const label = REGION_LABELS[regionId];

  setRegionError("");
  updateRegionSelectionUI(handleToggleRegion);

  if (result.action === "added") {
    if (result.removedId) {
      announce(`${label} seçildi. En fazla 3 bölge seçilebilir; ${REGION_LABELS[result.removedId]} çıkarıldı.`);
    } else if (state.selectedRegions.length === 3) {
      announce(`${label} seçildi. En fazla 3 bölge seçebilirsin. Yeni bir bölge seçersen en eski seçim çıkarılır.`);
    } else {
      announce(`${label} seçildi.`);
    }
  } else if (result.action === "removed") {
    announce(`${label} seçimden çıkarıldı.`);
  }
}

/**
 * Bölge seçimi ekranından Sorular ekranına geçiş.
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
  openQuestionsScreen();
}

/**
 * Sorular ekranını güncel state ile çizer ve açar.
 */
function openQuestionsScreen() {
  renderQuestionsScreen({
    onPainTypeChange: (value) => {
      state.painType = value;
      setPainTypeError("");
    },
    onDurationChange: (value) => {
      state.duration = value;
    },
    onFeverTraumaChange: (checked) => {
      state.hasFeverOrTrauma = checked;
    },
    onBack: () => {
      showScreen("bolge", "region-title");
    },
    onSubmit: handleGeneratePlan
  });

  showScreen("sorular", "questions-title");
}

/**
 * Çift tıklamaya karşı kilit bayrağı kullanarak plan üretir ve Plan ekranını açar.
 */
async function handleGeneratePlan() {
  if (state.isGeneratingPlan) {
    return;
  }

  if (!state.painType) {
    const submitBtn = document.getElementById("btn-questions-submit");
    const group = document.getElementById("pain-type-group");
    const message = "Devam etmek için ağrı tipini seçmelisin.";

    setPainTypeError(message);
    shakeElement(submitBtn);
    announce(message);
    if (group) {
      group.focus();
    }
    return;
  }

  state.isGeneratingPlan = true;
  const submitBtn = document.getElementById("btn-questions-submit");
  if (submitBtn) {
    submitBtn.disabled = true;
  }

  try {
    const loaded = await loadMovements();
    if (!loaded) {
      openPlanScreen();
      announce(state.movementsError);
      return;
    }

    state.safetyAcknowledged = false;
    state.planResult = buildPlan(state.movements, {
      selectedRegions: state.selectedRegions,
      painType: state.painType,
      duration: state.duration,
      hasFeverOrTrauma: state.hasFeverOrTrauma
    });

    saveLastPlan(state.planResult);
    openPlanScreen();
    announce("Kişisel hareket planın hazır.");
  } finally {
    state.isGeneratingPlan = false;
    if (submitBtn) {
      submitBtn.disabled = false;
    }
  }
}

/**
 * Plan ekranını çizer ve odak yönetimini uygular.
 */
function openPlanScreen(focusCardIndex = null) {
  renderPlanScreen({
    todayCompleted: isTodayCompleted(),
    onAcknowledgeSafety: () => {
      state.safetyAcknowledged = true;
      openPlanScreen();
      announce("Uyarı notu onaylandı. Rahatsızlık artarsa hareketi durdur.");
    },
    onSkipMovement: handleSkipMovement,
    onMarkDone: () => {
      markTodayCompleted();
      announce("Bugünkü plan tamamlandı olarak işaretlendi.");
      openTrackingScreen();
    },
    onNewPlan: startFreshFlow,
    onBackToQuestions: () => {
      clearScenarioQuery();
      openQuestionsScreen();
    },
    onRetryLoad: async () => {
      const ok = await loadMovements();
      if (ok && state.selectedRegions.length > 0 && state.painType) {
        await handleGeneratePlan();
      } else {
        openPlanScreen();
      }
    },
    onGoHome: () => {
      clearScenarioQuery();
      showScreen("giris", "intro-title");
    }
  });

  showScreen("plan", "plan-title");

  if (focusCardIndex !== null) {
    window.setTimeout(() => {
      const card = document.querySelector(`[data-card-index="${focusCardIndex}"]`);
      if (card) {
        card.focus();
      }
    }, 40);
  }
}

/**
 * URL'deki demo senaryo parametresini (?s=...) temizler.
 */
function clearScenarioQuery() {
  if (window.location.search) {
    window.history.replaceState({}, "", window.location.pathname);
  }
}

/**
 * "Yapamadım" tıklandığında kartı alternatifle değiştirir veya "atlandı" yapar.
 */
function handleSkipMovement(index) {
  if (!state.planResult || !state.planResult.items[index]) {
    return;
  }

  const currentItem = state.planResult.items[index];
  const currentIds = state.planResult.items
    .filter((item) => !item.skipped)
    .map((item) => item.id);

  const alternative = getAlternativeMovement(state.movements, currentItem, currentIds);

  if (alternative) {
    state.planResult.items[index] = alternative;
    announce(`${currentItem.ad} yerine ${alternative.ad} eklendi.`);
  } else {
    state.planResult.items[index] = {
      ...currentItem,
      skipped: true
    };
    announce(`${currentItem.ad} atlandı, toplam süre güncellendi.`);
  }

  state.planResult.totalSeconds = calculateTotalSeconds(state.planResult.items);
  saveLastPlan(state.planResult);
  openPlanScreen(index);
}

/**
 * Takip ekranını 7 günlük şerit ve son plan bilgisiyle çizer.
 */
function openTrackingScreen() {
  renderTrackingScreen({
    days: getLastSevenDays(),
    lastPlan: getLastPlan(),
    onStartNew: startFreshFlow,
    onGoBack: () => {
      showScreen("giris", "intro-title");
    }
  });

  showScreen("takip", "tracking-title");
}

/**
 * Seçimleri sıfırlayıp bölge seçimi ekranından yeni akış başlatır.
 */
function startFreshFlow() {
  clearScenarioQuery();
  resetSelections();
  updateRegionSelectionUI(handleToggleRegion);
  setRegionError("");
  showScreen("bolge", "region-title");
}

/**
 * URL parametrelerinde ?s=a veya ?s=b varsa doğrudan hazır plan ekranına gider.
 */
async function applyScenarioFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const scenarioKey = params.get("s");
  if (!scenarioKey || !DEMO_SCENARIOS[scenarioKey]) {
    return false;
  }

  const scenario = DEMO_SCENARIOS[scenarioKey];
  resetSelections();
  state.selectedRegions = [...scenario.selectedRegions];
  state.painType = scenario.painType;
  state.duration = scenario.duration;
  state.hasFeverOrTrauma = scenario.hasFeverOrTrauma;
  updateRegionSelectionUI(handleToggleRegion);

  await handleGeneratePlan();
  return true;
}

/**
 * Esc tuşuna basıldığında odak bir form alanında değilse bir önceki ekrana döner.
 * Sıra: plan -> sorular -> bolge -> giris (takip -> giris).
 */
function handleEscapeKey(event) {
  if (event.key !== "Escape") {
    return;
  }

  const active = document.activeElement;
  if (active) {
    const tag = active.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || active.isContentEditable) {
      return;
    }
  }

  const previousMap = {
    plan: { screen: "sorular", focus: "questions-title" },
    sorular: { screen: "bolge", focus: "region-title" },
    bolge: { screen: "giris", focus: "intro-title" },
    takip: { screen: "giris", focus: "intro-title" }
  };

  const target = previousMap[state.currentScreen];
  if (!target) {
    return;
  }

  if (state.currentScreen === "plan") {
    clearScenarioQuery();
    openQuestionsScreen();
    return;
  }

  if (state.currentScreen === "takip") {
    clearScenarioQuery();
  }
  showScreen(target.screen, target.focus);
}

/**
 * Uygulamayı başlatır ve temel bağlantıları kurar.
 */
async function initApp() {
  document.addEventListener("keydown", handleEscapeKey);

  renderRegionScreen({
    onToggleRegion: handleToggleRegion,
    onBack: () => showScreen("giris", "intro-title"),
    onNext: handleRegionNext
  });

  const startBtn = document.getElementById("btn-start");
  const sampleLink = document.getElementById("link-sample-plan");
  const brandHome = document.getElementById("brand-home");
  const trackingBtn = document.getElementById("nav-tracking-btn");

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      showScreen("bolge", "region-title");
    });
  }

  if (sampleLink) {
    sampleLink.addEventListener("click", async (event) => {
      event.preventDefault();
      window.history.replaceState({}, "", "?s=a");
      await applyScenarioFromUrl();
    });
  }

  if (brandHome) {
    brandHome.addEventListener("click", (event) => {
      event.preventDefault();
      clearScenarioQuery();
      showScreen("giris", "intro-title");
    });
  }

  if (trackingBtn) {
    trackingBtn.addEventListener("click", () => {
      openTrackingScreen();
    });
  }

  const params = new URLSearchParams(window.location.search);
  const scenarioKey = params.get("s");
  if (scenarioKey && DEMO_SCENARIOS[scenarioKey]) {
    await applyScenarioFromUrl();
    return;
  }

  showScreen("giris");
  // Arka planda hareket verisini önden çekerek geçiş hızını artır
  loadMovements();
}

initApp();
