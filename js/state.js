/*
 * Uygulamanın tek merkezi durum (state) nesnesi ve güncelleme fonksiyonları.
 * Tüm ekranlar verisini buradan okur ve değişiklikleri sadece bu fonksiyonlarla yapar.
 */

export const state = {
  // Geçerli ekran: "giris" | "bolge" | "sorular" | "plan" | "takip"
  currentScreen: "giris",

  // Seçilen bölge id'leri (en fazla 3 adet)
  selectedRegions: [],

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
 * Yeni bir akış için seçim alanlarını sıfırlar.
 */
export function resetSelections() {
  state.selectedRegions = [];
  state.painType = null;
  state.duration = "1-3-gun";
  state.hasFeverOrTrauma = false;
  state.planResult = null;
  state.safetyAcknowledged = false;
  state.isGeneratingPlan = false;
}
