/*
 * Gövde bölge haritası: tıklanamayan kafa parçası ve gövdeyi boşluksuz dolduran
 * 12 etkileşimli bölge poligonu tek inline SVG olarak üretilir.
 */

import { REGION_LABELS } from "./state.js";

/* 12 bölge poligonu (DOM / Tab sırası: yukarıdan aşağıya, sağdan sola) */
export const REGION_POLYGONS = [
  { id: "boyun", points: "108,84 132,84 136,110 104,110" },
  { id: "omuz-sag", points: "120,106 106,108 92,113 78,124 69,138 67,152 78,158 120,158" },
  { id: "omuz-sol", points: "120,106 134,108 148,113 162,124 171,138 173,152 162,158 120,158" },
  { id: "ust-sirt", points: "88,158 152,158 148,200 144,250 96,250 92,200" },
  { id: "bel-sag", points: "96,250 120,250 120,330 88,330 86,290" },
  { id: "bel-sol", points: "120,250 144,250 154,290 152,330 120,330" },
  { id: "dirsek-sag", points: "68,152 88,160 86,240 64,236" },
  { id: "dirsek-sol", points: "152,160 172,152 176,236 154,240" },
  { id: "elbilegi-sag", points: "64,236 86,240 86,318 82,344 68,340 62,314" },
  { id: "elbilegi-sol", points: "154,240 176,236 178,314 172,340 158,344 154,318" },
  { id: "diz-sag", points: "88,330 120,330 120,430 114,500 116,520 96,520 98,500 94,430" },
  { id: "diz-sol", points: "120,330 152,330 146,430 144,500 144,520 124,520 126,500 120,430" }
];

/**
 * Gövde SVG HTML metnini üretir.
 * DOM sırası: kafa (tıklanamayan) -> boyun -> omuzlar -> üst sırt -> bel -> dirsek -> el bileği -> diz.
 */
export function buildBodySvgMarkup() {
  const regionMarkup = REGION_POLYGONS.map((region) => {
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
        <polygon points="${region.points}" />
      </g>`;
  }).join("");

  return `
    <svg
      class="body-svg"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 545"
      role="group"
      aria-label="Ağrı bölgesi seçimi"
    >
      <g class="govde-kafa" aria-hidden="true"><ellipse cx="120" cy="56" rx="25" ry="34"/></g>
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
 * Seçili bölgelere göre SVG poligonlarının vurgusunu ve aria-pressed değerini günceller.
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
