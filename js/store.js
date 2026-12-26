/*
 * localStorage katmanı.
 * Kural: localStorage'a hiçbir zaman ham metin yazılmaz; tüm değerler JSON olarak saklanır.
 * Boş, bozuk veya erişilemeyen depolama durumlarında uygulama çökmeden varsayılan değer döner.
 */

const STORAGE_KEYS = {
  lastPlan: "neredeAgriyor:lastPlan",
  tracking: "neredeAgriyor:tracking",
  preferences: "neredeAgriyor:preferences"
};

/**
 * Yerel tarihi YYYY-MM-DD biçiminde döndürür.
 */
export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * JSON verisini güvenle okur. Hata olursa fallback döner.
 */
function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch {
    return fallback;
  }
}

/**
 * Veriyi JSON olarak güvenle yazar. Başarı durumunu boolean döndürür.
 */
function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Kaydedilmiş son planı döndürür.
 */
export function getLastPlan() {
  const data = readJson(STORAGE_KEYS.lastPlan, null);
  if (!data || typeof data !== "object" || !Array.isArray(data.items)) {
    return null;
  }
  return data;
}

/**
 * Üretilen son plan özetini kaydeder.
 */
export function saveLastPlan(planResult) {
  if (!planResult || !Array.isArray(planResult.items)) {
    return false;
  }

  const record = {
    date: getLocalDateKey(),
    savedAt: new Date().toISOString(),
    regions: planResult.inputSnapshot.selectedRegions,
    painType: planResult.inputSnapshot.painType,
    duration: planResult.inputSnapshot.duration,
    totalSeconds: planResult.totalSeconds,
    items: planResult.items.map((item) => ({
      id: item.id,
      ad: item.ad,
      sure_sn: item.sure_sn,
      skipped: Boolean(item.skipped)
    }))
  };

  return writeJson(STORAGE_KEYS.lastPlan, record);
}

/**
 * Tamamlanan günlerin YYYY-MM-DD dizisini döndürür.
 */
export function getCompletedDates() {
  const data = readJson(STORAGE_KEYS.tracking, null);
  if (!Array.isArray(data)) {
    return [];
  }
  return data.filter((entry) => typeof entry === "string" && /^\d{4}-\d{2}-\d{2}$/.test(entry));
}

/**
 * Bugünün tarihini tamamlanan günler listesine ekler.
 */
export function markTodayCompleted() {
  const today = getLocalDateKey();
  const dates = getCompletedDates();

  if (!dates.includes(today)) {
    dates.push(today);
  }

  // Son 30 günü saklayarak gereksiz büyümeyi önle
  const trimmed = dates.sort().slice(-30);
  writeJson(STORAGE_KEYS.tracking, trimmed);
  return trimmed;
}

/**
 * Bugün planın yapılıp yapılmadığını döndürür.
 */
export function isTodayCompleted() {
  return getCompletedDates().includes(getLocalDateKey());
}

/**
 * Son 7 günün şerit verisini (eski -> yeni) üretir.
 */
export function getLastSevenDays() {
  const completedSet = new Set(getCompletedDates());
  const dayFormatter = new Intl.DateTimeFormat("tr-TR", { weekday: "short" });
  const dateFormatter = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" });

  const days = [];
  const today = new Date();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const dayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = getLocalDateKey(dayDate);

    days.push({
      key,
      label: offset === 0 ? "Bugün" : dayFormatter.format(dayDate),
      fullDate: dateFormatter.format(dayDate),
      done: completedSet.has(key),
      isToday: offset === 0
    });
  }

  return days;
}

/**
 * Kullanıcı tercihlerini döndürür.
 */
export function getPreferences() {
  const data = readJson(STORAGE_KEYS.preferences, null);
  if (!data || typeof data !== "object") {
    return { compactView: false };
  }
  return {
    compactView: Boolean(data.compactView)
  };
}

/**
 * Kullanıcı tercihlerini JSON olarak kaydeder.
 */
export function savePreferences(prefs) {
  return writeJson(STORAGE_KEYS.preferences, {
    compactView: Boolean(prefs && prefs.compactView)
  });
}
