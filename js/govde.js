/*
 * Gövde bölge haritası: anatomik oranlı, eğri hatlı kafa parçası ve 12 etkileşimli
 * <path> bölgesi tek inline SVG olarak üretilir.
 */

import { REGION_LABELS } from "./state.js";

/* 12 bölge yolu (DOM / Tab sırası: yukarıdan aşağıya, sağdan sola) */
export const REGION_PATHS = [
  { id: "boyun", d: "M113,76 L127,76 C129,86 132,94 135,100 L105,100 C108,94 111,86 113,76 Z" },
  { id: "omuz-sag", d: "M120,100 L105,100 C96,102 86,108 76,118 C68,126 63,136 62,148 L62,162 L120,162 Z" },
  { id: "omuz-sol", d: "M120,100 L135,100 C144,102 154,108 164,118 C172,126 177,136 178,148 L178,162 L120,162 Z" },
  { id: "ust-sirt", d: "M88,162 C91,190 93,220 94,250 L146,250 C147,220 149,190 152,162 Z" },
  { id: "bel-sag", d: "M94,250 L120,250 L120,320 L80,320 C82,296 88,272 94,250 Z" },
  { id: "bel-sol", d: "M120,250 L146,250 C152,272 158,296 160,320 L120,320 Z" },
  { id: "dirsek-sag", d: "M62,162 C59,192 57,232 57,270 L87,270 C89,232 92,192 94,162 Z" },
  { id: "dirsek-sol", d: "M178,162 C181,192 183,232 183,270 L153,270 C151,232 148,192 146,162 Z" },
  { id: "elbilegi-sag", d: "M57,270 C58,300 60,325 62,345 L60,362 C59,374 64,384 70,388 L78,386 C83,382 84,372 83,362 L84,345 C86,325 87,300 88,270 Z" },
  { id: "elbilegi-sol", d: "M183,270 C182,300 180,325 178,345 L180,362 C181,374 176,384 170,388 L162,386 C157,382 156,372 157,362 L156,345 C154,325 153,300 152,270 Z" },
  { id: "diz-sag", d: "M80,320 C78,355 84,395 90,420 C88,450 92,490 96,512 L94,534 L118,534 L114,512 C116,490 118,450 116,420 C119,395 120,355 120,320 Z" },
  { id: "diz-sol", d: "M160,320 C162,355 156,395 150,420 C152,450 148,490 144,512 L146,534 L122,534 L126,512 C124,490 122,450 124,420 C121,395 120,355 120,320 Z" }
];

/**
 * Gövde SVG HTML metnini üretir.
 * DOM sırası: kafa (tıklanamayan) -> boyun -> omuzlar -> üst sırt -> bel -> dirsek -> el bileği -> diz.
 */
export function buildBodySvgMarkup() {
  const regionMarkup = REGION_PATHS.map((region) => {
    const label = REGION_LABELS[region.id];
    return `
      <g
        id="${region.id}"
        class="bolge"
        tabindex="0"
        role="button"
        aria-pressed="false"
        aria-label="${label} bölgesi"
      >
        <path class="bolge-alan" d="${region.d}" />
      </g>`;
  }).join("");

  return `
    <svg
      class="body-svg"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 560"
      stroke-linejoin="round"
      stroke-linecap="round"
      role="group"
      aria-label="Ağrı bölgesi seçimi"
    >
      <g class="govde-kafa" aria-hidden="true"><path d="M120,20 C133,20 144,32 144,48 C144,62 137,73 127,78 L113,78 C103,73 96,62 96,48 C96,32 107,20 120,20 Z"/></g>
      ${regionMarkup}
    </svg>
  `;
}

/**
 * Gövde SVG'sini hedef konteynere inline basar ve tıklama + klavye olaylarını bağlar.
 */
export function mountBodySvg(containerEl, selectedRegions, onToggleRegion) {
  if (!containerEl) {
    return;
  }

  containerEl.innerHTML = buildBodySvgMarkup();
  const regionGroups = containerEl.querySelectorAll(".bolge");

  for (const group of regionGroups) {
    const regionId = group.id;

    group.addEventListener("click", () => {
      onToggleRegion(regionId);
    });

    // Enter veya Space tuşuyla klavyeden seçim yapabilmek için
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onToggleRegion(regionId);
      }
    });
  }

  updateBodySvgSelection(containerEl, selectedRegions);
}

/**
 * Seçili bölgelere göre SVG alanlarının vurgusunu ve aria-pressed değerini günceller.
 */
export function updateBodySvgSelection(containerEl, selectedRegions) {
  if (!containerEl) {
    return;
  }

  const hasSelection = selectedRegions.length > 0;
  const svgEl = containerEl.querySelector(".body-svg");
  if (svgEl) {
    svgEl.classList.toggle("has-selection", hasSelection);
  }

  const regionGroups = containerEl.querySelectorAll(".bolge");
  for (const group of regionGroups) {
    const isSelected = selectedRegions.includes(group.id);
    group.classList.toggle("is-selected", isSelected);
    group.setAttribute("aria-pressed", String(isSelected));
  }
}

/**
 * Doğrulama hatasında ilk etkileşimli bölgeye (boyun) odaklanır.
 */
export function focusFirstRegion(containerEl) {
  if (!containerEl) {
    return;
  }

  const firstRegion = containerEl.querySelector(".bolge");
  if (firstRegion) {
    firstRegion.focus();
  }
}
