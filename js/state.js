/*
 * Uygulamanın tek merkezi durum (state) nesnesi ve güncelleme fonksiyonları.
 * Tüm ekranlar verisini buradan okur ve değişiklikleri sadece bu fonksiyonlarla yapar.
 */

export const MAX_REGIONS = 3;

/*
 * 17 bölge id'sinin kullanıcıya gösterilen Türkçe adları.
 * Görünüm önden olduğu için "-sag" görüntünün sol tarafına karşılık gelir.
 */
export const REGION_LABELS = {
  "bas": "Baş",
  "boyun": "Boyun",
  "omuz-sag": "Sağ omuz",
  "omuz-sol": "Sol omuz",
  "ust-sirt": "Üst sırt",
  "bel-sag": "Sağ bel",
  "bel-sol": "Sol bel",
  "dirsek-sag": "Sağ dirsek",
  "dirsek-sol": "Sol dirsek",
  "elbilegi-sag": "Sağ el bileği",
  "elbilegi-sol": "Sol el bileği",
  "el-sag": "Sağ el",
  "el-sol": "Sol el",
  "bacak-sag": "Sağ bacak",
  "bacak-sol": "Sol bacak",
  "ayak-sag": "Sağ ayak",
  "ayak-sol": "Sol ayak"
};

export const state = {
  // Geçerli ekran: "giris" | "bolge" | "sorular" | "plan" | "takip"
  currentScreen: "giris",

  // Seçilen bölge id'leri (en fazla 3 adet, eklenme sırasıyla)
  selectedRegions: [],

  // 4. bölge seçildiğinde kullanıcıya gösterilecek geçici uyarı
  regionWarning: "",

  // Ağrı tipi: "sertlik" | "zonklama" | "yanma" | "uyusma" | null
  painType: null,

  // Ağrı süresi: "1-3-gun" | "1-hafta" | "2-4-hafta" | "6-hafta-plus"
  duration: "1-3-gun",

  // Ateş veya travma sonrası onay kutusu
  hasFeverOrTrauma: false,

  // Üretilen plan ve güvenlik bayrağı durumu
  planResult: null,
  safetyAcknowledged: false,

  // Çift tıklama ile yinelenen plan üretimini önleyen kilit bayrağı
  isGeneratingPlan: false,

  // data/movements.json üzerinden yüklenen tüm hareketler
  movements: [],
  movementsError: null
};

/**
 * Geçerli ekranı günceller.
 */
export function setScreen(screenName) {
  state.currentScreen = screenName;
}

/**
 * Bir bölgeyi seçime ekler veya seçimden çıkarır.
 * En fazla 3 bölge seçilebilir; 4. seçildiğinde en eski seçim düşer.
 * Ekran okuyucuya duyuru ve UI uyarısı için sonucu nesne olarak döndürür.
 */
export function toggleRegion(regionId) {
  if (!REGION_LABELS[regionId]) {
    return { action: "invalid", removedId: null };
  }

  const existingIndex = state.selectedRegions.indexOf(regionId);

  if (existingIndex !== -1) {
    state.selectedRegions.splice(existingIndex, 1);
    state.regionWarning = "";
    return { action: "removed", removedId: null };
  }

  let removedId = null;

  if (state.selectedRegions.length >= MAX_REGIONS) {
    removedId = state.selectedRegions.shift();
    state.regionWarning = `En fazla ${MAX_REGIONS} bölge seçebilirsin. ${REGION_LABELS[removedId]} seçimden çıkarıldı.`;
  } else {
    state.regionWarning = "";
  }

  state.selectedRegions.push(regionId);

  if (!removedId && state.selectedRegions.length === MAX_REGIONS) {
    state.regionWarning = `En fazla ${MAX_REGIONS} bölge seçebilirsin. Yeni bir bölge seçersen en eski seçim çıkarılır.`;
  }

  return { action: "added", removedId };
}

/**
 * Yeni bir akış için seçim alanlarını sıfırlar.
 */
export function resetSelections() {
  state.selectedRegions = [];
  state.regionWarning = "";
  state.painType = null;
  state.duration = "1-3-gun";
  state.hasFeverOrTrauma = false;
  state.planResult = null;
  state.safetyAcknowledged = false;
  state.isGeneratingPlan = false;
}
