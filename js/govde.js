/*
 * Gövde bölge haritası: tıklanamayan kafa parçası ve gövdeyi boşluksuz dolduran
 * 12 etkileşimli bölge poligonu tek inline SVG olarak üretilir.
 */

import { REGION_LABELS } from "./state.js";

/* 12 bölge poligonu (DOM / Tab sırası: yukarıdan aşağıya, sağdan sola) */
export const REGION_POLYGONS = [
  { id: "boyun", points: "112,98 148,98 152,136 108,136" },
  { id: "omuz-sag", points: "130,134 112,136 84,142 56,158 52,182 64,192 130,192" },
  { id: "omuz-sol", points: "130,134 148,136 176,142 204,158 208,182 196,192 130,192" },
  { id: "ust-sirt", points: "92,192 168,192 162,262 156,300 104,300 98,262" },
  { id: "bel-sag", points: "104,300 130,300 130,430 98,430 94,360" },
  { id: "bel-sol", points: "130,300 156,300 166,360 162,430 130,430" },
  { id: "dirsek-sag", points: "64,192 92,198 88,300 54,294" },
  { id: "dirsek-sol", points: "168,198 196,192 206,294 172,300" },
  { id: "elbilegi-sag", points: "54,294 88,300 86,400 56,394" },
  { id: "elbilegi-sol", points: "172,300 206,294 204,394 174,400" },
  { id: "diz-sag", points: "100,430 130,430 128,620 132,672 96,672 104,620" },
  { id: "diz-sol", points: "130,430 160,430 156,620 164,672 128,672 132,620" }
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
      viewBox="0 0 260 760"
      role="group"
      aria-label="Ağrı bölgesi seçimi"
    >
      <g class="govde-kafa" aria-hidden="true"><ellipse cx="130" cy="62" rx="32" ry="42"/></g>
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
