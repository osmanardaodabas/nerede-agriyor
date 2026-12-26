/*
 * Gövde bölge haritası: tam insan silüeti ve clipPath ile kırpılmış 13 etkileşimli
 * bölge alanı + eklem ayırıcı çizgileri tek inline SVG olarak üretilir.
 */

import { REGION_LABELS } from "./state.js";

const SILUET_D = "M150,20 C168,20 180,36 180,58 C180,74 174,88 165,97 C162,100 160,104 160,109 L162,132 C172,137 188,142 200,148 C211,153 219,160 222,170 C225,180 226,190 226,200 L226,290 C226,320 225,350 224,380 C223,410 221,435 219,455 C218,466 217,472 219,478 C220,486 220,492 217,496 C214,500 209,500 206,496 C204,492 205,485 204,478 C203,470 202,462 201,452 C199,430 197,405 196,380 C195,350 194,320 194,295 L194,240 C193,225 193,212 194,200 C189,240 184,275 180,310 C184,335 192,355 198,370 C200,400 200,440 199,480 C198,510 197,545 195,580 C194,610 193,630 193,640 L196,652 L198,664 L165,664 L167,652 L172,640 C171,630 170,610 169,580 C168,545 166,510 165,480 C164,450 158,425 152,410 L150,402 L148,410 C142,425 136,450 135,480 C134,510 132,545 131,580 C130,610 129,630 128,640 L133,652 L135,664 L102,664 L104,652 L107,640 C107,630 106,610 105,580 C103,545 102,510 101,480 C100,440 100,400 102,370 C108,355 116,335 120,310 C116,275 111,240 106,200 C107,212 107,225 106,240 L106,295 C106,320 105,350 104,380 C103,405 101,430 99,452 C98,462 97,470 96,478 C95,485 96,492 94,496 C91,500 86,500 83,496 C80,492 80,486 81,478 C83,472 82,466 81,455 C79,435 77,410 76,380 C75,350 74,320 74,290 L74,200 C74,190 75,180 78,170 C81,160 89,153 100,148 C112,142 128,137 138,132 L140,109 C140,104 138,100 135,97 C126,88 120,74 120,58 C120,36 132,20 150,20 Z";

const REGION_AREAS = [
  { id: "bas",         points: "0,0 300,0 300,107 0,107" },
  { id: "boyun",       points: "0,107 300,107 300,142 0,142" },
  { id: "omuz-sag",    points: "150,142 300,142 300,215 150,215" },
  { id: "omuz-sol",    points: "0,142 150,142 150,215 0,215" },
  { id: "ust-sirt",    points: "95,215 205,215 205,315 95,315" },
  { id: "bel-sag",     points: "150,315 205,315 205,412 150,412" },
  { id: "bel-sol",     points: "95,315 150,315 150,412 95,412" },
  { id: "dirsek-sag",  points: "190,215 300,215 300,395 190,395" },
  { id: "dirsek-sol",  points: "0,215 110,215 110,395 0,395" },
  { id: "elbilegi-sag",points: "195,395 300,395 300,520 195,520" },
  { id: "elbilegi-sol",points: "0,395 105,395 105,520 0,520" },
  { id: "diz-sag",     points: "150,410 200,410 200,720 150,720" },
  { id: "diz-sol",     points: "100,410 150,410 150,720 100,720" }
];

const JOINT_LINES = [
  [100, 107, 200, 107], [60, 142, 240, 142], [90, 215, 210, 215], [110, 315, 190, 315], [130, 410, 170, 410],
  [150, 142, 150, 215], [150, 315, 150, 720]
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
      viewBox="0 0 300 720"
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
