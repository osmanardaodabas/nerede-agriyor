/*
 * Gövde bölge haritası: tam insan silüeti ve clipPath ile kırpılmış 13 etkileşimli
 * bölge alanı + eklem ayırıcı çizgileri tek inline SVG olarak üretilir.
 */

import { REGION_LABELS } from "./state.js";

const SILUET_D = "M140,20 C158,20 171,36 171,58 C171,76 164,90 155,97 C152,100 151,103 151,107 L153,126 C163,132 178,138 190,146 C199,152 205,158 208,166 C211,174 212,184 212,194 C212,215 210,245 209,275 C208,305 208,335 209,365 C210,395 212,415 216,430 C214,440 214,448 209,452 C204,456 196,454 192,448 C190,443 188,436 188,430 C187,415 185,395 184,365 C183,335 183,305 184,275 C185,248 187,218 176,196 L176,185 C172,215 168,250 165,285 C164,295 164,300 165,308 C168,325 174,340 180,350 C183,375 186,400 188,430 C190,460 188,495 185,525 C183,548 181,562 181,572 C181,582 184,592 186,596 L158,596 C159,588 158,575 158,565 C159,545 160,525 159,500 C158,472 154,445 150,420 C146,400 143,388 140,378 C137,388 134,400 130,420 C126,445 122,472 121,500 C120,525 121,545 122,565 C122,575 123,588 124,596 L96,596 C98,592 99,582 99,572 C99,562 97,548 95,525 C92,495 90,460 92,430 C94,400 97,375 100,350 C106,340 112,325 115,308 C116,300 116,295 115,285 C112,250 108,215 104,185 L104,196 C93,218 95,248 96,275 C97,305 97,335 96,365 C95,395 93,415 92,430 C92,436 90,443 88,448 C84,454 76,456 71,452 C66,448 66,440 64,430 C68,415 70,395 71,365 C72,335 72,305 71,275 C70,245 68,215 68,194 C68,184 69,174 72,166 C75,158 81,152 90,146 C102,138 117,132 127,126 L127,107 C127,103 126,100 123,97 C114,90 107,76 107,58 C107,36 120,20 140,20 Z";

const REGION_AREAS = [
  { id: "bas",          points: "50,0 230,0 230,107 50,107" },
  { id: "boyun",        points: "50,107 230,107 230,128 50,128" },
  { id: "omuz-sag",     points: "50,128 140,128 140,190 50,190" },
  { id: "omuz-sol",     points: "140,128 230,128 230,190 140,190" },
  { id: "ust-sirt",     points: "100,190 180,190 180,300 100,300" },
  { id: "bel-sag",      points: "100,300 140,300 140,382 100,382" },
  { id: "bel-sol",      points: "140,300 180,300 180,382 140,382" },
  { id: "dirsek-sag",   points: "50,190 100,190 100,375 50,375" },
  { id: "dirsek-sol",   points: "180,190 230,190 230,375 180,375" },
  { id: "diz-sag",      points: "100,382 140,382 140,610 86,610 86,465 100,465" },
  { id: "diz-sol",      points: "140,382 180,382 180,465 194,465 194,610 140,610" },
  { id: "elbilegi-sag", points: "50,375 100,375 100,465 50,465" },
  { id: "elbilegi-sol", points: "180,375 230,375 230,465 180,465" }
];

const JOINT_LINES = [
  [100, 107, 180, 107], [70, 128, 210, 128], [90, 190, 190, 190], [110, 300, 170, 300], [120, 382, 160, 382],
  [140, 128, 140, 190], [140, 300, 140, 610]
];

export { SILUET_D, REGION_AREAS, JOINT_LINES };

/**
 * Gövde SVG HTML metnini üretir.
 * Katman sırası: <defs><clipPath> -> .siluet -> kırpılmış 13 bölge + eklem çizgileri.
 */
export function buildBodySvgMarkup() {
  const regionMarkup = REGION_AREAS.map((region) => {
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
        <polygon class="bolge-alan" points="${region.points}" />
      </g>`;
  }).join("");

  const jointMarkup = JOINT_LINES
    .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`)
    .join("");

  return `
    <svg
      class="body-svg"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="50 0 180 610"
      stroke-linejoin="round"
      stroke-linecap="round"
      role="group"
      aria-label="Ağrı bölgesi seçimi"
    >
      <defs>
        <clipPath id="govde-kirp">
          <path d="${SILUET_D}" />
        </clipPath>
      </defs>
      <path class="siluet" d="${SILUET_D}" />
      <g clip-path="url(#govde-kirp)">
        ${regionMarkup}
        <g class="eklemler" aria-hidden="true">
          ${jointMarkup}
        </g>
      </g>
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
