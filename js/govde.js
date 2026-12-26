/*
 * Gövde bölge haritası: tam insan silüeti ve clipPath ile kırpılmış 13 etkileşimli
 * bölge alanı + eklem ayırıcı çizgileri tek inline SVG olarak üretilir.
 */

import { REGION_LABELS } from "./state.js";

const SILUET_D = "M150,24 C169,24 182,42 182,66 C182,84 174,103 164,112 C161,116 160,119 160,123 L164,146 C174,152 190,158 202,166 C212,172 219,179 222,188 C226,196 227,208 227,220 C227,242 225,272 223,302 C221,332 220,362 219,392 C218,422 217,442 216,458 C216,464 216,470 219,478 C221,486 221,494 218,499 C215,503 209,503 205,499 C202,495 201,488 200,482 C200,476 200,470 200,464 C199,440 198,410 197,380 C196,350 195,320 194,290 C194,270 194,245 194,220 L194,215 C190,242 184,272 180,302 C178,320 178,330 180,340 C184,360 190,380 196,395 C199,420 200,450 199,480 C198,510 196,540 197,570 C196,600 192,640 191,665 C190,678 191,692 192,700 L170,700 C171,690 172,678 172,665 C171,640 170,610 169,585 C168,555 166,520 163,490 C160,462 155,440 150,425 C145,440 140,462 137,490 C134,520 132,555 131,585 C130,610 129,640 128,665 C128,678 129,690 130,700 L108,700 C109,692 110,678 109,665 C108,640 104,600 103,570 C104,540 102,510 101,480 C100,450 101,420 104,395 C110,380 116,360 120,340 C122,330 122,320 120,302 C116,272 110,242 106,215 C106,245 106,270 106,290 C105,320 104,350 103,380 C102,410 101,440 100,464 C100,470 100,476 100,482 C99,488 98,495 95,499 C91,503 85,503 82,499 C79,494 79,486 81,478 C84,470 84,464 84,458 C83,442 82,422 81,392 C80,362 79,332 77,302 C75,272 73,242 73,220 C73,208 74,196 78,188 C81,179 88,172 98,166 C110,158 126,152 136,146 L136,123 C136,119 135,116 132,112 C122,103 118,84 118,66 C118,42 131,24 150,24 Z";

const REGION_AREAS = [
  { id: "bas",          points: "55,0 245,0 245,122 55,122" },
  { id: "boyun",        points: "55,122 245,122 245,152 55,152" },
  { id: "omuz-sag",     points: "55,152 150,152 150,228 55,228" },
  { id: "omuz-sol",     points: "150,152 245,152 245,228 150,228" },
  { id: "ust-sirt",     points: "108,228 196,228 196,335 108,335" },
  { id: "bel-sag",      points: "104,335 150,335 150,428 104,428" },
  { id: "bel-sol",      points: "150,335 196,335 196,428 150,428" },
  { id: "dirsek-sag",   points: "55,228 108,228 108,400 55,400" },
  { id: "dirsek-sol",   points: "196,228 245,228 245,400 196,400" },
  { id: "elbilegi-sag", points: "55,400 104,400 104,520 55,520" },
  { id: "elbilegi-sol", points: "196,400 245,400 245,520 196,520" },
  { id: "diz-sag",      points: "104,428 150,428 150,720 104,720" },
  { id: "diz-sol",      points: "150,428 196,428 196,720 150,720" }
];

const JOINT_LINES = [
  [100, 122, 200, 122], [70, 152, 230, 152], [90, 228, 210, 228], [115, 335, 185, 335], [130, 428, 170, 428],
  [150, 152, 150, 228], [150, 335, 150, 720]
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
      viewBox="55 0 190 720"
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
