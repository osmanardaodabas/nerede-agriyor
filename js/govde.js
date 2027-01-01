/*
 * Gövde bölge haritası: assets/govde.svg üzerinden alınan izlenmiş insan silüeti
 * ve kırpılmış kadrajda 17 etkileşimli bölge alanı + eklem çizgileri.
 */

import { REGION_LABELS } from "./state.js";

const SILUET_VIEWBOX = "74 12 128 345";
const VIEWBOX_BOUNDS = { minX: 74, minY: 12, maxX: 202, maxY: 357 };
const MIN_TOUCH_PX = 44;
// 360px mobilde .body-svg-host genişliği 150px olduğundan varsayılan ölçek 150 / 128
const DEFAULT_SCALE_PX_PER_UNIT = 150 / 128;
const SILUET_D = "m 117.13508,349.79017 c -0.25572,-0.1695 -0.83172,-0.23515 -1.28,-0.14589 -0.44829,0.0893 -1.24708,-0.0153 -1.77508,-0.2323 -0.528,-0.21703 -1.14063,-0.36505 -1.3614,-0.32893 -0.22077,0.0361 -0.94077,-0.18094 -1.6,-0.48234 -3.17269,-1.45054 -3.15795,-2.6153 0.0805,-6.3607 1.96251,-2.26971 3.90439,-5.11166 5.07705,-7.43026 0.72795,-1.43931 0.87109,-2.21362 1.03524,-5.6 0.36382,-7.5056 0.19327,-8.8034 -3.22878,-24.56974 -3.66029,-16.86394 -4.20731,-21.17475 -3.67993,-28.99982 0.17583,-2.60896 0.38198,-4.96331 0.45811,-5.23188 0.0761,-0.26856 0.36833,-2.5763 0.64934,-5.1283 0.71989,-6.53772 0.25775,-18.207 -0.94414,-23.84 -1.38174,-6.47592 -2.35558,-12.59389 -3.19283,-20.05835 -2.33727,-20.83789 -1.72027,-36.99308 2.08438,-54.57603 0.95186,-4.39896 1.26399,-6.56399 1.2687,-8.8 0.003,-1.63109 0.21957,-4.54962 0.4803,-6.48562 1.02736,-7.62849 1.11166,-8.96595 0.78826,-12.50596 -0.32224,-3.52724 -2.43033,-15.605 -2.8639,-16.40795 -0.14024,-0.25972 -0.39094,0.3826 -0.6245,1.6 -0.21461,1.11865 -1.10232,5.00202 -1.97268,8.62972 -1.30106,5.42281 -1.63671,7.44308 -1.88733,11.36 -0.48466,7.57463 -1.22903,10.51293 -6.557338,25.88419 -4.558131,13.14943 -4.80087,14.85601 -2.738925,19.25609 1.515278,3.23351 1.907798,5.22177 1.915742,9.70391 0.0033,1.848 0.12382,4.24689 0.267876,5.33088 0.393693,2.96244 -0.313867,4.14186 -2.018766,3.36506 -1.066769,-0.48605 -1.683065,-1.84429 -2.080526,-4.58522 -0.187483,-1.2929 -0.475846,-2.67472 -0.640808,-3.07072 -0.829158,-1.99044 -2.233651,0.53011 -2.233651,4.00859 0,2.81003 0.372331,4.01756 1.687719,5.47354 0.593195,0.6566 1.553869,2.16952 2.134831,3.36205 0.889015,1.82487 1.000461,2.29078 0.703733,2.94203 -0.218048,0.47856 -0.622344,0.77379 -1.05966,0.77379 -0.773936,0 -6.176056,-3.96461 -7.425666,-5.44968 -0.437019,-0.51937 -1.45074,-2.93798 -2.304711,-5.49876 l -1.524533,-4.57156 0.848449,-6.4 c 0.466647,-3.52 0.91398,-8.2 0.994074,-10.4 0.08009,-2.2 0.291963,-5.368 0.470821,-7.04 0.178858,-1.672 0.484969,-7.216 0.680245,-12.32 0.525087,-13.72432 1.18893,-18.38146 3.831556,-26.88 0.778147,-2.50248 1.132894,-4.59505 1.627456,-9.6 0.347827,-3.52001 1.06065,-9.17189 1.58405,-12.55974 0.787327,-5.0962 0.951961,-7.14049 0.953522,-11.84 0.0028,-8.359286 0.819062,-12.953819 3.109485,-17.50199 2.108103,-4.186133 6.074395,-7.041824 12.484445,-8.988679 5.07902,-1.542596 13.99957,-5.644619 16.07748,-7.393062 1.6926,-1.424228 2.23157,-3.002326 2.23968,-6.557767 0.007,-2.948216 -0.0404,-3.160002 -1.09174,-4.905915 -0.67659,-1.123584 -1.30914,-2.798357 -1.64629,-4.358769 -0.3081,-1.42595 -0.71279,-2.534086 -0.92545,-2.534086 -1.19356,0 -2.78664,-3.2315 -3.35883,-6.813212 -0.37964,-2.376502 -0.0381,-3.813938 1.01808,-4.285236 0.64156,-0.286275 0.67171,-0.506114 0.60907,-4.441368 -0.0767,-4.816376 0.25741,-6.892335 1.55557,-9.666424 2.43583,-5.205257 7.59716,-8.062978 14.56662,-8.065233 7.33122,-0.0024 12.58716,3.452225 14.95854,9.831879 0.59073,1.589213 0.68636,2.545744 0.70263,7.027821 0.0179,4.936269 0.0499,5.192684 0.65856,5.28 2.31274,0.331772 0.94494,9.012338 -1.67742,10.645516 -0.57072,0.355441 -1.11732,1.006257 -1.21466,1.446257 -0.73174,3.307777 -1.30772,4.999868 -2.09952,6.167969 -0.86024,1.269056 -0.91685,1.553958 -0.92231,4.642309 -0.006,3.635962 0.32764,4.808727 1.78938,6.28152 1.34388,1.354052 10.46699,5.671297 15.65634,7.408907 2.45765,0.822924 5.47145,2.01704 6.69733,2.653591 6.88419,3.574685 9.7647,10.779529 9.76924,24.435242 0.001,4.50668 0.16501,6.67261 0.79719,10.56 0.43742,2.68976 1.1549,8.34646 1.59439,12.57047 0.71818,6.90233 0.94202,8.14984 2.21062,12.32 2.29896,7.55715 2.86988,11.91516 3.39564,25.92 0.18831,5.016 0.55425,11.11855 0.81321,13.56122 0.25896,2.44267 0.46872,5.61067 0.46612,7.04 -0.003,1.42933 0.37599,5.31112 0.84129,8.62622 l 0.846,6.02743 -1.35794,4.21257 c -0.74687,2.31691 -1.5639,4.61387 -1.81561,5.10437 -0.25172,0.4905 -1.99923,2.11625 -3.88335,3.61278 -3.74333,2.97328 -4.74902,3.29319 -5.30972,1.68905 -0.24032,-0.68753 -0.0997,-1.22796 0.74923,-2.88 0.57478,-1.1185 1.44397,-2.46564 1.93154,-2.99364 1.39599,-1.51177 1.681,-2.33175 1.82843,-5.26048 0.11165,-2.21783 0.0272,-2.94917 -0.44362,-3.84047 -1.13201,-2.14309 -1.78745,-1.51533 -2.36348,2.26369 -0.58313,3.82554 -1.62704,5.37529 -3.33247,4.94725 -0.99437,-0.24957 -1.1954,-1.28652 -0.79322,-4.09153 0.18441,-1.28615 0.33209,-3.63446 0.32818,-5.21846 -0.01,-3.9598 0.44589,-6.17366 1.96512,-9.54766 1.23578,-2.74449 1.28948,-2.99434 1.10718,-5.151 -0.23708,-2.80458 -1.28664,-6.36785 -4.95475,-16.82134 -4.35107,-12.3998 -5.02188,-15.14072 -5.5162,-22.53892 -0.24964,-3.73616 -0.6388,-6.18931 -1.72931,-10.90108 -0.77395,-3.344 -1.66214,-7.28763 -1.97375,-8.76361 -0.41189,-1.95098 -0.63555,-2.51882 -0.81925,-2.08 -0.50466,1.20555 -2.4936,12.63605 -2.83263,16.27926 -0.35515,3.81638 -0.31626,4.4328 0.80788,12.80435 0.25997,1.936 0.47738,4.816 0.48312,6.4 0.006,1.584 0.28518,4.176 0.62096,5.76 0.33578,1.584 0.90662,4.28397 1.26853,5.99994 4.1304,19.58352 3.59136,45.3137 -1.46311,69.84006 -0.99173,4.8123 -1.15898,6.34463 -1.4495,13.28 -0.31884,7.61141 -0.30346,8.04001 0.52729,14.69994 0.59767,4.7914 0.8555,8.36161 0.85505,11.84 -9.1e-4,7.04001 -0.3088,9.01744 -4.18051,26.84926 -2.97779,13.71471 -3.18206,15.37543 -2.8206,22.9308 0.10425,2.17906 0.3679,3.99742 0.69208,4.77324 0.74301,1.77811 3.77919,6.25723 5.59479,8.25369 1.7887,1.96689 2.27707,2.79527 2.27707,3.86244 0,0.83891 -0.8891,1.83063 -1.6412,1.83063 -0.25894,0 -0.61846,0.14766 -0.79894,0.32814 -0.18047,0.18047 -0.78122,0.38547 -1.33501,0.45556 -0.55378,0.0701 -1.17281,0.22997 -1.37561,0.35531 -0.54667,0.33786 -3.36608,0.55725 -6.20924,0.48315 -0.528,-0.0138 -1.84681,0.0598 -2.93069,0.16336 -2.43041,0.23232 -2.97794,-0.0387 -4.42788,-2.19173 -0.81345,-1.20792 -1.12303,-2.01794 -1.12726,-2.94951 -0.004,-0.89026 -0.29856,-1.7163 -0.96,-2.69243 -1.09962,-1.62281 -1.1683,-2.50903 -0.45341,-5.85093 0.3685,-1.72259 0.44472,-3.15362 0.28857,-5.41776 -0.168,-2.436 -0.089,-3.60236 0.37924,-5.6 1.16762,-4.98134 0.53887,-18.21306 -1.37804,-28.9999 -1.20964,-6.8069 -1.35406,-14.09313 -0.42026,-21.20326 1.0093,-7.68507 0.94679,-10.06886 -0.44054,-16.8 -0.95266,-4.62214 -1.21162,-6.7455 -1.48306,-12.16 -0.44203,-8.81758 -0.84867,-13.6925 -1.7617,-21.12 -1.11255,-9.05051 -2.07059,-19.91115 -2.08181,-23.6 -0.003,-0.99947 -0.053,-1.04 -1.28316,-1.04 -0.704,0 -1.28,0.11614 -1.28,0.2581 0,2.60996 -1.19827,16.85504 -1.91636,22.7819 -1.1679,9.63934 -1.50062,13.3831 -1.92677,21.6799 -0.37831,7.36522 -0.28099,6.59215 -1.83406,14.56959 -1.30208,6.68828 -1.30626,5.95081 0.0984,17.35051 0.70545,5.72537 0.47654,12.53612 -0.63996,19.04 -1.11524,6.4966 -1.72146,12.34874 -1.97234,19.04 -0.17126,4.56752 -0.10813,5.95323 0.39358,8.64 0.41498,2.22229 0.56998,4.30005 0.50731,6.80039 -0.0576,2.29755 0.0921,4.57355 0.41369,6.28973 0.55683,2.9716 0.42426,4.022 -0.69418,5.50009 -0.48783,0.6447 -0.74973,1.42629 -0.75059,2.24 -0.002,1.49529 -1.71651,4.55934 -2.89843,5.1786 -0.50687,0.26557 -1.45294,0.34939 -2.70025,0.23924 -2.69668,-0.23816 -3.38581,-0.24157 -4.48,-0.0222 -0.528,0.10587 -1.16921,0.0538 -1.42492,-0.1157 z";

/*
 * BBox kırpılmış kadraj: viewBox="74 12 128 345" (x=82.77..193.68, y=18.57..350.01, cx=138.23)
 * -sag görüntünün sol yarısı (x <= 138), -sol sağ yarısıdır (x >= 138).
 * bel bandı y=197'de (kasık üstünde) biter; dış kenar y=184'ten sonra 100/176'ya taşarak
 * bileğe (x=97.2 / 179.2) değmeden gövde eğrisini (x=106 / 170.4) tam izler.
 * DOM sırası: bas, boyun, omuz-sag, omuz-sol, ust-sirt, bel-sag, bel-sol,
 * dirsek-sag, dirsek-sol, elbilegi-sag, elbilegi-sol, el-sag, el-sol,
 * bacak-sag, bacak-sol, ayak-sag, ayak-sol.
 */
const REGION_AREAS = [
  { id: "bas",          points: "80,19 196,19 196,57 80,57" },
  { id: "boyun",        points: "80,57 196,57 196,73 80,73" },
  { id: "omuz-sag",     points: "104,73 80,73 82,102 87,122 104,122" },
  { id: "omuz-sol",     points: "172,73 196,73 194,102 189,122 172,122" },
  { id: "ust-sirt",     points: "104,73 172,73 172,161 156,160 138,159 120,160 104,161" },
  { id: "bel-sag",      points: "104,161 120,160 138,159 138,201 120,200 104,197" },
  { id: "bel-sol",      points: "172,161 156,160 138,159 138,201 156,200 172,197" },
  { id: "dirsek-sag",   points: "80,122 104,122 104,180 80,180" },
  { id: "dirsek-sol",   points: "172,122 196,122 196,180 172,180" },
  { id: "elbilegi-sag", points: "80,180 104,180 104,199 80,199" },
  { id: "elbilegi-sol", points: "172,180 196,180 196,199 172,199" },
  { id: "el-sag",       points: "80,199 104,199 104,217 80,217" },
  { id: "el-sol",       points: "172,199 196,199 196,217 172,217" },
  { id: "bacak-sag",    points: "104,197 120,200 138,201 138,332 80,332 80,217 104,217" },
  { id: "bacak-sol",    points: "172,197 156,200 138,201 138,332 196,332 196,217 172,217" },
  { id: "ayak-sag",     points: "80,332 138,332 138,351 80,351" },
  { id: "ayak-sol",     points: "138,332 196,332 196,351 138,351" }
];

const JOINT_LINES = [
  [118, 57, 158, 57], [105, 73, 171, 73], [104, 73, 104, 122], [172, 73, 172, 122],
  [104, 161, 120, 160], [120, 160, 138, 159], [138, 159, 156, 160], [156, 160, 172, 161],
  [104, 197, 120, 200], [120, 200, 138, 201], [138, 201, 156, 200], [156, 200, 172, 197],
  [138, 201, 138, 351]
];

export { SILUET_VIEWBOX, SILUET_D, REGION_AREAS, JOINT_LINES };

/**
 * Poligon nokta metninden sınır kutusunu hesaplar.
 */
function getPolygonBbox(pointsText) {
  const pts = pointsText.trim().split(/\s+/).map((pair) => {
    const [x, y] = pair.split(",").map(Number);
    return { x, y };
  });
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return {
    pts,
    minX,
    maxX,
    minY,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    area: (maxX - minX) * (maxY - minY)
  };
}

/**
 * Küçük bölgeleri kendi bbox merkezinden yalnızca 44x44 CSS px'e ulaşacak kadar
 * dışa ölçekler ve viewBox sınırları içinde tutar. Büyük bölgeleri şişirmez.
 */
function buildTouchPathD(region, scalePxPerUnit = DEFAULT_SCALE_PX_PER_UNIT) {
  const safeScale = scalePxPerUnit > 0 ? scalePxPerUnit : DEFAULT_SCALE_PX_PER_UNIT;
  const minUnits = MIN_TOUCH_PX / safeScale;
  const b = getPolygonBbox(region.points);

  const scaleX = b.width < minUnits ? minUnits / b.width : 1;
  const scaleY = b.height < minUnits ? minUnits / b.height : 1;

  // Eğer bölge zaten 44x44 px üzerindeyse orijinal poligonu koru
  if (scaleX === 1 && scaleY === 1) {
    const first = b.pts[0];
    const rest = b.pts.slice(1).map((p) => `L${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
    return `M${first.x.toFixed(2)},${first.y.toFixed(2)} ${rest} Z`;
  }

  const targetW = Math.min(b.width * scaleX, VIEWBOX_BOUNDS.maxX - VIEWBOX_BOUNDS.minX);
  const targetH = Math.min(b.height * scaleY, VIEWBOX_BOUNDS.maxY - VIEWBOX_BOUNDS.minY);

  let x1 = b.cx - targetW / 2;
  let x2 = b.cx + targetW / 2;
  let y1 = b.cy - targetH / 2;
  let y2 = b.cy + targetH / 2;

  // viewBox dışına taşarsa genişliği/yüksekliği koruyarak içeri kaydır
  if (x1 < VIEWBOX_BOUNDS.minX) {
    x2 += VIEWBOX_BOUNDS.minX - x1;
    x1 = VIEWBOX_BOUNDS.minX;
  }
  if (x2 > VIEWBOX_BOUNDS.maxX) {
    x1 -= x2 - VIEWBOX_BOUNDS.maxX;
    x2 = VIEWBOX_BOUNDS.maxX;
  }
  if (y1 < VIEWBOX_BOUNDS.minY) {
    y2 += VIEWBOX_BOUNDS.minY - y1;
    y1 = VIEWBOX_BOUNDS.minY;
  }
  if (y2 > VIEWBOX_BOUNDS.maxY) {
    y1 -= y2 - VIEWBOX_BOUNDS.maxY;
    y2 = VIEWBOX_BOUNDS.maxY;
  }

  x1 = Math.max(VIEWBOX_BOUNDS.minX, x1);
  x2 = Math.min(VIEWBOX_BOUNDS.maxX, x2);
  y1 = Math.max(VIEWBOX_BOUNDS.minY, y1);
  y2 = Math.min(VIEWBOX_BOUNDS.maxY, y2);

  // Komşu bölge sınırı sızmalarını önle:
  // - boyun omuz üstüne (y > 73) taşmaz; yukarı doğru büyür (baş içi g[clip-path]'te üsttedir)
  // - ayak bacak altına (y < 332) taşmaz; aşağı doğru viewBox kenarına kadar büyür
  if (region.id === "boyun") {
    y2 = b.maxY;
    y1 = Math.max(VIEWBOX_BOUNDS.minY, y2 - targetH);
  } else if (region.id === "ayak-sag" || region.id === "ayak-sol") {
    y1 = b.minY;
    y2 = Math.min(VIEWBOX_BOUNDS.maxY, y1 + targetH);
  }

  return `M${x1.toFixed(2)},${y1.toFixed(2)} L${x2.toFixed(2)},${y1.toFixed(2)} L${x2.toFixed(2)},${y2.toFixed(2)} L${x1.toFixed(2)},${y2.toFixed(2)} Z`;
}

/**
 * Küçük bölgeleri en sona koyarak g.dokunma katmanındaki çakışma sırasını belirler.
 * boyun poligonu tam genişlikte tanımlı olduğu için gerçek alanı küçüktür; el/bilek/ayak
 * ile birlikte üstte kalmalıdır.
 */
function getTouchLayerRegions() {
  const priority = {
    "el-sag": 3,
    "el-sol": 3,
    "ayak-sag": 3,
    "ayak-sol": 3,
    "boyun": 2,
    "elbilegi-sag": 2,
    "elbilegi-sol": 2,
    "omuz-sag": 1,
    "omuz-sol": 1
  };
  return [...REGION_AREAS].sort((a, b) => {
    const pa = priority[a.id] || 0;
    const pb = priority[b.id] || 0;
    if (pa !== pb) {
      return pa - pb;
    }
    return getPolygonBbox(b.points).area - getPolygonBbox(a.points).area;
  });
}

/**
 * SVG görüntülendikten sonra gerçek ekran ölçeğine göre g.dokunma yollarını günceller.
 */
function updateTouchLayerPaths(svgEl) {
  if (!svgEl) {
    return;
  }
  const rect = svgEl.getBoundingClientRect();
  const vbWidth = VIEWBOX_BOUNDS.maxX - VIEWBOX_BOUNDS.minX;
  const scale = rect.width > 0 ? rect.width / vbWidth : DEFAULT_SCALE_PX_PER_UNIT;
  const byId = new Map(REGION_AREAS.map((r) => [r.id, r]));

  const paths = svgEl.querySelectorAll(".dokunma-alani");
  for (const pathEl of paths) {
    const region = byId.get(pathEl.dataset.region);
    if (region) {
      pathEl.setAttribute("d", buildTouchPathD(region, scale));
    }
  }
}

/**
 * Gövde SVG HTML metnini üretir.
 * Katman sırası: defs -> .zemin -> .siluet -> .dokunma -> g[clip-path] -> .siluet-cizgi.
 */
export function buildBodySvgMarkup(scalePxPerUnit = DEFAULT_SCALE_PX_PER_UNIT) {
  const touchMarkup = getTouchLayerRegions().map((region) => {
    const d = buildTouchPathD(region, scalePxPerUnit);
    return `<path class="dokunma-alani" data-region="${region.id}" d="${d}" fill="none" pointer-events="all" aria-hidden="true" />`;
  }).join("\n        ");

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
      viewBox="${SILUET_VIEWBOX}"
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
      <ellipse class="zemin" cx="138" cy="353" rx="34" ry="3.5" aria-hidden="true" />
      <path class="siluet" d="${SILUET_D}" />
      <g class="dokunma" aria-hidden="true">
        ${touchMarkup}
      </g>
      <g clip-path="url(#govde-kirp)">
        ${regionMarkup}
        <g class="eklemler" aria-hidden="true">
          ${jointMarkup}
        </g>
      </g>
      <path class="siluet-cizgi" d="${SILUET_D}" aria-hidden="true" />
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
  const svgEl = containerEl.querySelector(".body-svg");
  const touchAreas = containerEl.querySelectorAll(".dokunma-alani");
  const regionGroups = containerEl.querySelectorAll(".bolge");

  for (const area of touchAreas) {
    area.addEventListener("click", () => {
      onToggleRegion(area.dataset.region);
    });
  }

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

  updateTouchLayerPaths(svgEl);
  window.addEventListener("resize", () => updateTouchLayerPaths(svgEl));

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
