/*
 * Gövde bölge haritası: gerçek insan oranlı 13 etkileşimli <path> bölgesi
 * (baş dahil) tek inline SVG olarak üretilir.
 */

import { REGION_LABELS } from "./state.js";

/* 13 bölge yolu (DOM / Tab sırası: yukarıdan aşağıya, sağdan sola) */
export const REGION_PATHS = [
  { id: "bas", d: "M150,20 C170,20 182,38 182,60 C182,80 172,96 160,103 L140,103 C128,96 118,80 118,60 C118,38 130,20 150,20 Z" },
  { id: "boyun", d: "M140,100 L160,100 C161,110 164,120 168,128 L132,128 C136,120 139,110 140,100 Z" },
  { id: "omuz-sag", d: "M150,128 L132,128 C120,130 106,136 94,146 C84,154 76,166 74,180 L74,185 L150,185 Z" },
  { id: "omuz-sol", d: "M150,128 L168,128 C180,130 194,136 206,146 C216,154 224,166 226,180 L226,185 L150,185 Z" },
  { id: "ust-sirt", d: "M106,185 C110,220 114,255 118,290 L182,290 C186,255 190,220 194,185 Z" },
  { id: "bel-sag", d: "M118,290 L150,290 L150,380 L104,380 C106,350 110,318 118,290 Z" },
  { id: "bel-sol", d: "M150,290 L182,290 C190,318 194,350 196,380 L150,380 Z" },
  { id: "dirsek-sag", d: "M74,185 C72,215 76,255 82,285 L106,285 C107,255 108,220 108,185 Z" },
  { id: "dirsek-sol", d: "M226,185 C228,215 224,255 218,285 L194,285 C193,255 192,220 192,185 Z" },
  { id: "elbilegi-sag", d: "M82,285 C84,325 87,370 88,415 L85,425 C83,440 85,458 89,468 C91,473 96,473 99,468 L103,455 C104,438 103,425 102,415 L106,285 Z" },
  { id: "elbilegi-sol", d: "M218,285 C216,325 213,370 212,415 L215,425 C217,440 215,458 211,468 C209,473 204,473 201,468 L197,455 C196,438 197,425 198,415 L194,285 Z" },
  { id: "diz-sag", d: "M104,380 C106,415 112,455 116,490 C112,515 118,555 122,590 L124,612 L121,630 L119,648 L147,648 L149,630 L147,612 C149,585 151,545 150,510 C150,465 152,420 150,380 Z" },
  { id: "diz-sol", d: "M196,380 C194,415 188,455 184,490 C188,515 182,555 178,590 L176,612 L179,630 L181,648 L153,648 L151,630 L153,612 C151,585 149,545 150,510 C150,465 148,420 150,380 Z" }
];

/**
 * Gövde SVG HTML metnini üretir.
 * DOM sırası: baş -> boyun -> omuzlar -> üst sırt -> bel -> dirsek -> el bileği -> diz.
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
      viewBox="0 0 300 700"
      stroke-linejoin="round"
      stroke-linecap="round"
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label="Ağrı bölgesi seçimi"
    >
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
 * Doğrulama hatasında ilk etkileşimli bölgeye (baş) odaklanır.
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
