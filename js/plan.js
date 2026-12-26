/*
 * Plan üretimi, puanlama ve güvenlik bayrağı hesaplamaları.
 * Bu dosyadaki tüm fonksiyonlar saftır (DOM'a dokunmaz), kolayca test edilebilir.
 */

export const PAIN_TYPE_LABELS = {
  sertlik: "Sertlik",
  zonklama: "Zonklama",
  yanma: "Yanma",
  uyusma: "Uyuşma"
};

export const DURATION_LABELS = {
  "1-3-gun": "1-3 gün",
  "1-hafta": "1 hafta",
  "2-4-hafta": "2-4 hafta",
  "6-hafta-plus": "6 haftadan fazla"
};

/**
 * Güvenlik bayraklarını değerlendirir ve gerekiyorsa üst bant bilgisini döndürür.
 */
export function evaluateSafetyFlags({ painType, duration, hasFeverOrTrauma }) {
  const isRedFlag = Boolean(hasFeverOrTrauma);
  const isNumbness = painType === "uyusma";
  const isChronicThrobbing = duration === "6-hafta-plus" && painType === "zonklama";
  const isOrangeFlag = isNumbness || isChronicThrobbing;

  if (isRedFlag) {
    return {
      hasAnyFlag: true,
      severity: "danger",
      title: "Ateş veya travma sonrası ağrıda önce hekime görün.",
      message: "Bu durumda hareket denemeden önce bir sağlık profesyoneline danışman daha güvenlidir.",
      allowDismiss: true
    };
  }

  if (isOrangeFlag) {
    return {
      hasAnyFlag: true,
      severity: "warn",
      title: isNumbness
        ? "Uyuşma varsa önce hekime görün."
        : "6 haftadan uzun süren zonklayan ağrıda önce hekime görün.",
      message: "Planı daha yumuşak hareketlerle sınırladık. Rahatsızlık artarsa hemen dur.",
      allowDismiss: true
    };
  }

  return {
    hasAnyFlag: false,
    severity: "none",
    title: "",
    message: "",
    allowDismiss: false
  };
}

/**
 * Tek bir hareket için puan hesaplar.
 * Kurallar:
 * - tip hareketin tipler listesinde: +3
 * - süre 6 haftadan az VE seviye "orta": +2
 * - güvenlik bayrağı açık VE seviye "nazik": +2
 * - tip kontrendike listesinde: -5
 */
export function scoreMovement(movement, input, hasSafetyFlag) {
  let score = 0;

  if (movement.tipler.includes(input.painType)) {
    score += 3;
  }

  const isUnderSixWeeks = input.duration !== "6-hafta-plus";
  if (isUnderSixWeeks && movement.seviye === "orta") {
    score += 2;
  }

  if (hasSafetyFlag && movement.seviye === "nazik") {
    score += 2;
  }

  if (movement.kontrendike.includes(input.painType)) {
    score -= 5;
  }

  return score;
}

/**
 * Kontrendike hareketin geçerli bir alternatifi olup olmadığını kontrol eder.
 */
function hasValidAlternative(movement, allMovementsById) {
  if (!movement.alternatif_id) {
    return false;
  }
  return allMovementsById.has(movement.alternatif_id);
}

/**
 * Verilen girdilere göre en uygun 3 hareketlik planı üretir.
 */
export function buildPlan(allMovements, input) {
  const safety = evaluateSafetyFlags(input);
  const byId = new Map(allMovements.map((item) => [item.id, item]));

  // 1) Seçilen bölgelere ait hareketleri filtrele
  const regionMatches = allMovements.filter((item) =>
    input.selectedRegions.includes(item.bolge)
  );

  // 2) Kontrendike olup alternatifi bulunan hareketleri hiç gösterme
  const eligible = regionMatches.filter((item) => {
    const isContraindicated = item.kontrendike.includes(input.painType);
    if (isContraindicated && hasValidAlternative(item, byId)) {
      return false;
    }
    return true;
  });

  // 3) Puanla ve sırala (eşitlikte id'ye göre sabit sıralama)
  const scored = eligible
    .map((movement) => ({
      movement,
      score: scoreMovement(movement, input, safety.hasAnyFlag)
    }))
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.movement.id.localeCompare(b.movement.id);
    });

  // 4) En yüksek 3 hareketi seç
  const picked = scored.slice(0, 3);

  // 5) Plan içinde mutlaka en az bir "nazik" hareket bulunmasını garanti et
  const hasGentle = picked.some((entry) => entry.movement.seviye === "nazik");
  if (!hasGentle && picked.length > 0) {
    const bestGentle = scored.find((entry) => entry.movement.seviye === "nazik");
    if (bestGentle) {
      picked[picked.length - 1] = bestGentle;
    }
  }

  const items = picked.map((entry) => ({
    ...entry.movement,
    score: entry.score,
    skipped: false,
    replacedFrom: null
  }));

  return {
    items,
    safety,
    totalSeconds: calculateTotalSeconds(items),
    inputSnapshot: {
      selectedRegions: [...input.selectedRegions],
      painType: input.painType,
      duration: input.duration,
      hasFeverOrTrauma: Boolean(input.hasFeverOrTrauma)
    }
  };
}

/**
 * Bir hareket için kullanılabilecek alternatif hareketi bulur.
 * Eğer alternatif zaten planda varsa veya yoksa null döner.
 * Yerine gelen hareket, orijinal kartın süresini korur.
 */
export function getAlternativeMovement(allMovements, currentItem, currentPlanIds) {
  if (!currentItem.alternatif_id) {
    return null;
  }

  const alt = allMovements.find((item) => item.id === currentItem.alternatif_id);
  if (!alt) {
    return null;
  }

  if (currentPlanIds.includes(alt.id)) {
    return null;
  }

  return {
    ...alt,
    // Alternatif hareket orijinal kartın süresiyle gelir
    sure_sn: currentItem.sure_sn,
    score: currentItem.score,
    skipped: false,
    replacedFrom: currentItem.ad
  };
}

/**
 * Atlanmamış hareketlerin toplam süresini saniye cinsinden hesaplar.
 */
export function calculateTotalSeconds(items) {
  return items.reduce((sum, item) => {
    if (item.skipped) {
      return sum;
    }
    return sum + Number(item.sure_sn || 0);
  }, 0);
}

/**
 * Saniye değerini okunaklı Türkçe süre metnine çevirir.
 */
export function formatDuration(totalSeconds) {
  const safeSeconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  if (minutes === 0) {
    return `${seconds} sn`;
  }
  if (seconds === 0) {
    return `${minutes} dk`;
  }
  return `${minutes} dk ${seconds} sn`;
}
