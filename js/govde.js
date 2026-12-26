/*
 * Gövde bölge haritası: eğri hatlı, tıklanamayan kafa parçası ve 12 etkileşimli
 * <path> bölgesi tek inline SVG olarak üretilir.
 */

import { REGION_LABELS } from "./state.js";

/* 12 bölge yolu (DOM / Tab sırası: yukarıdan aşağıya, sağdan sola) */
export const REGION_PATHS = [
  { id: "boyun", d: "M118 74 L142 74 L148 108 L112 108 Z" },
  { id: "omuz-sag", d: "M130 106 L116 106 C108 107 100 112 94 120 C87 129 82 139 70 150 L130 150 Z" },
  { id: "omuz-sol", d: "M130 106 L144 106 C152 107 160 112 166 120 C173 129 178 139 190 150 L130 150 Z" },
  { id: "ust-sirt", d: "M84 150 L176 150 C172 172 169 205 167 240 L93 240 C91 205 88 172 84 150 Z" },
  { id: "bel-sag", d: "M93 240 L130 240 L130 330 L88 330 C88 302 90 268 93 240 Z" },
  { id: "bel-sol", d: "M130 240 L167 240 C170 268 172 302 172 330 L130 330 Z" },
  { id: "dirsek-sag", d: "M58 150 L84 150 C86 180 86 215 86 250 L62 250 C62 215 60 180 58 150 Z" },
  { id: "dirsek-sol", d: "M202 150 L176 150 C174 180 174 215 174 250 L198 250 C198 215 200 180 202 150 Z" },
  { id: "elbilegi-sag", d: "M62 250 L86 250 C86 280 86 305 84 325 C83 338 80 348 78 356 L66 356 C64 348 62 338 61 325 C60 305 60 280 62 250 Z" },
  { id: "elbilegi-sol", d: "M198 250 L174 250 C174 280 174 305 176 325 C177 338 180 348 182 356 L194 356 C196 348 198 338 199 325 C200 305 200 280 198 250 Z" },
  { id: "diz-sag", d: "M94 330 L130 330 L129 390 L126 440 L124 462 L126 470 L104 470 L106 462 L104 440 L101 390 Z" },
  { id: "diz-sol", d: "M166 330 L130 330 L131 390 L134 440 L136 462 L134 470 L156 470 L154 462 L156 440 L159 390 Z" }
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
      viewBox="0 0 260 500"
      stroke-linejoin="round"
      role="group"
      aria-label="Ağrı bölgesi seçimi"
    >
      <g class="govde-kafa" aria-hidden="true"><path d="M130 20 C145 20 156 32 156 48 C156 63 147 74 138 79 L122 79 C113 74 104 63 104 48 C104 32 115 20 130 20 Z"/></g>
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
