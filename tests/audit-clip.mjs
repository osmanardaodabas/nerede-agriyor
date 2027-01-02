/*
 * FAZ 31 — Gövde SVG kırpma (clipPath) ve geometri regresyon testi.
 * Çalıştırma:
 *   node tests/audit-clip.mjs
 *   node tests/audit-clip.mjs --out-dir <klasor>   (ekran görüntülerini kaydeder)
 *
 * Bağımlılık: sadece Node.js yerleşik modülleri + kurulu Google Chrome.
 */

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const outDirIdx = args.indexOf("--out-dir");
const outDir = outDirIdx !== -1 ? path.resolve(args[outDirIdx + 1]) : null;
const profileBase = outDir || path.join(repoRoot, ".tmp-audit-profile");
const cleanupProfile = !outDir;

const assert = (cond, msg) => {
  if (!cond) {
    throw new Error(`FAIL: ${msg}`);
  }
};

// ---------------------------------------------------------------------------
// 1. Statik SVG yapısı ve 5px ızgara kapsama testi
// ---------------------------------------------------------------------------
const govde = await import(pathToFileURL(path.join(repoRoot, "js/govde.js")).href);
const { SILUET_D, REGION_AREAS, JOINT_LINES, buildBodySvgMarkup } = govde;

const markup = buildBodySvgMarkup();
assert(markup.includes('<clipPath id="govde-kirp">'), "clipPath#govde-kirp eksik");
assert(markup.includes(`clip-path="url(#govde-kirp)"`), "g[clip-path] sarmalayıcısı eksik");
assert(markup.includes(`d="${SILUET_D}"`), "SILUET_D path metni eksik");

const clipMatches = markup.match(/<clipPath id="govde-kirp">\s*<path d="([^"]+)"\s*\/>\s*<\/clipPath>/);
assert(clipMatches && clipMatches[1] === SILUET_D, "clipPath path d değeri SILUET_D ile birebir aynı değil");

const parsePoly = (s) => s.trim().split(/\s+/).map((p) => {
  const [x, y] = p.split(",").map(Number);
  return { x, y };
});
const pointInPoly = (pt, poly) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
    if (((yi > pt.y) !== (yj > pt.y)) && (pt.x < (xj - xi) * (pt.y - yi) / ((yj - yi) || 1e-9) + xi)) {
      inside = !inside;
    }
  }
  return inside;
};
const sampleRelPath = (d, steps = 16) => {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g);
  let i = 0, cmd = "", cx = 0, cy = 0, sx = 0, sy = 0;
  const pts = [];
  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === "m") {
      cx += +tokens[i++]; cy += +tokens[i++]; sx = cx; sy = cy; pts.push({ x: cx, y: cy }); cmd = "l";
    } else if (cmd === "l") {
      const nx = cx + +tokens[i++], ny = cy + +tokens[i++];
      for (let s = 1; s <= steps; s++) pts.push({ x: cx + (nx - cx) * s / steps, y: cy + (ny - cy) * s / steps });
      cx = nx; cy = ny;
    } else if (cmd === "c") {
      const x1 = cx + +tokens[i++], y1 = cy + +tokens[i++];
      const x2 = cx + +tokens[i++], y2 = cy + +tokens[i++];
      const nx = cx + +tokens[i++], ny = cy + +tokens[i++];
      for (let s = 1; s <= steps; s++) {
        const t = s / steps, m = 1 - t;
        pts.push({
          x: m * m * m * cx + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t * t * t * nx,
          y: m * m * m * cy + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t * t * t * ny
        });
      }
      cx = nx; cy = ny;
    } else if (cmd === "z" || cmd === "Z") {
      for (let s = 1; s <= steps; s++) pts.push({ x: cx + (sx - cx) * s / steps, y: cy + (sy - cy) * s / steps });
      cx = sx; cy = sy;
    }
  }
  return pts;
};

const polys = REGION_AREAS.map((r) => ({ id: r.id, pts: parsePoly(r.points) }));
const silPts = sampleRelPath(SILUET_D, 16);

let insideSil = 0, oneHit = 0, gaps = 0, overlaps = 0;
for (let y = 20; y <= 352; y += 5) {
  for (let x = 82; x <= 196; x += 5) {
    if (!pointInPoly({ x, y }, silPts)) continue;
    insideSil++;
    const hits = polys.filter((p) => pointInPoly({ x: x + 0.001, y: y + 0.001 }, p.pts));
    if (hits.length === 0) gaps++;
    else if (hits.length === 1) oneHit++;
    else overlaps++;
  }
}
console.log(`[1] 5px ızgara: toplam=${insideSil}, tek-bölge=${oneHit}, boşluk=${gaps}, çakışma=${overlaps}`);
assert(gaps === 0 && overlaps === 0, `Izgara kapsama hatası: gaps=${gaps}, overlaps=${overlaps}`);

// ---------------------------------------------------------------------------
// 2. Yerel HTTP sunucusu (geçici port)
// ---------------------------------------------------------------------------
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png"
};
const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || "/").split("?")[0];
  const rel = cleanUrl === "/" ? "index.html" : cleanUrl.replace(/^\/+/, "");
  const fullPath = path.join(repoRoot, rel);
  if (!fullPath.startsWith(repoRoot) || !fs.existsSync(fullPath)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(fullPath);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(fullPath).pipe(res);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

// ---------------------------------------------------------------------------
// 3. Başsız Chrome CDP testi
// ---------------------------------------------------------------------------
const chromeCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser"
];
const chromePath = chromeCandidates.find((p) => fs.existsSync(p));
assert(chromePath, "Google Chrome / Chromium bulunamadı");

const profileDir = path.join(profileBase, `cdp-audit-${Date.now()}`);
fs.mkdirSync(profileDir, { recursive: true });
const cdpPort = 9222 + Math.floor(Math.random() * 200);
const chromeProc = spawn(chromePath, [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  `--remote-debugging-port=${cdpPort}`,
  `--user-data-dir=${profileDir}`,
  "--window-size=1280,900",
  "about:blank"
], { stdio: "ignore" });

const cleanup = () => {
  try { chromeProc.kill(); } catch {}
  try { server.close(); } catch {}
  if (cleanupProfile) {
    try { fs.rmSync(profileBase, { recursive: true, force: true }); } catch {}
  } else {
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
  }
};
process.on("exit", cleanup);

async function waitForDevTools(retries = 30) {
  for (let i = 0; i < retries; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
      if (r.ok) return await r.json();
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Chrome DevTools bağlantısı kurulamadı");
}

const tabs = await waitForDevTools();
const page = tabs.find((t) => t.type === "page") || tabs[0];
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let msgId = 0;
const pending = new Map();
const consoleErrors = [];
const exceptions = [];
const networkFailures = [];

ws.onmessage = (ev) => {
  const data = JSON.parse(ev.data);
  if (data.id && pending.has(data.id)) {
    const { resolve, reject } = pending.get(data.id);
    pending.delete(data.id);
    if (data.error) reject(new Error(data.error.message));
    else resolve(data.result);
    return;
  }
  if (data.method === "Runtime.exceptionThrown") exceptions.push(data.params.exceptionDetails.text);
  if (data.method === "Log.entryAdded" && data.params.entry.level === "error") consoleErrors.push(data.params.entry.text);
  if (data.method === "Runtime.consoleAPICalled" && data.params.type === "error") {
    consoleErrors.push(data.params.args.map((a) => a.value || a.description).join(" "));
  }
  if (data.method === "Network.responseReceived" && data.params.response.status >= 400) {
    networkFailures.push(`${data.params.response.status} ${data.params.response.url}`);
  }
};

const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++msgId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const ev = async (expression) => {
  const res = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.text);
  return res.result.value;
};

try {
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${baseUrl}/` });
  await new Promise((r) => setTimeout(r, 600));
  await ev(`document.getElementById("btn-start").click()`);
  await new Promise((r) => setTimeout(r, 300));

  // A) DOM hiyerarşisi ve clipPath kontrolü
  const domAudit = await ev(`(() => {
    const svg = document.querySelector(".body-svg");
    const clip = svg.querySelector("#govde-kirp path");
    const sil = svg.querySelector(".siluet");
    const wrapper = svg.querySelector("g[clip-path]");
    const touchGroup = svg.querySelector("g.dokunma");
    const touchAreas = [...svg.querySelectorAll("g.dokunma .dokunma-alani")];
    const silLine = svg.querySelector(".siluet-cizgi");
    const regions = [...svg.querySelectorAll("g.bolge")];
    const order = [...svg.children].map((el) =>
      el.tagName + (el.className?.baseVal ? "." + el.className.baseVal.trim().split(/\\s+/).join(".") : "") +
      (el.hasAttribute("clip-path") ? "[clip-path]" : "")
    );
    return {
      hasClipPath: !!clip,
      clipMatchesSil: !!clip && !!sil && clip.getAttribute("d") === sil.getAttribute("d"),
      wrapperComputedClipPath: getComputedStyle(wrapper).clipPath,
      regionCount: regions.length,
      touchGroupOutsideClip: !!touchGroup && !wrapper.contains(touchGroup),
      touchAreaCount: touchAreas.length,
      allRegionsInsideWrapper: regions.every((g) => wrapper.contains(g)),
      jointsInsideWrapper: wrapper.contains(svg.querySelector(".eklemler")),
      silLineOutsideWrapper: !wrapper.contains(silLine),
      order,
      jointCount: svg.querySelectorAll(".eklemler line").length
    };
  })()`);
  console.log("[2] DOM & clipPath:", JSON.stringify(domAudit));
  assert(domAudit.hasClipPath && domAudit.clipMatchesSil, "clipPath path eksik veya SILUET_D ile uyuşmuyor");
  assert(domAudit.wrapperComputedClipPath === 'url("#govde-kirp")', `Beklenen clipPath url("#govde-kirp"), gelen: ${domAudit.wrapperComputedClipPath}`);
  assert(domAudit.touchGroupOutsideClip, "g.dokunma kırpma sarmalayıcısının dışında değil");
  assert(domAudit.touchAreaCount === REGION_AREAS.length, `dokunma-alani sayısı uyuşmuyor: ${domAudit.touchAreaCount}`);
  assert(domAudit.allRegionsInsideWrapper && domAudit.jointsInsideWrapper && domAudit.silLineOutsideWrapper, "Katman sarmalama sırası hatalı");
  assert(
    JSON.stringify(domAudit.order) === JSON.stringify(["defs", "ellipse.zemin", "path.siluet", "g.dokunma", "g[clip-path]", "path.siluet-cizgi"]),
    `Beklenmeyen SVG çocuk sırası: ${domAudit.order.join(" -> ")}`
  );
  assert(domAudit.regionCount === REGION_AREAS.length, `Bölge sayısı uyuşmuyor: ${domAudit.regionCount}`);
  assert(domAudit.jointCount === JOINT_LINES.length, `Eklem çizgisi sayısı uyuşmuyor: ${domAudit.jointCount}`);

  // B) Tüm 17 bölge için getBoundingClientRect() raporu + gerçek piksel sızıntı regresyonu
  const baseShot = await send("Page.captureScreenshot", { format: "png" });
  const hostRect = await ev(`(() => {
    const r = document.querySelector(".body-svg-host").getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  })()`);

  const regionIds = REGION_AREAS.map((r) => r.id);
  const rawOverflows = [];
  const pixelViolations = [];

  for (const id of regionIds) {
    // Bölgeyi seç
    const rectInfo = await ev(`(() => {
      const g = document.getElementById(${JSON.stringify(id)});
      g.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      document.activeElement?.blur?.();
      const sil = document.querySelector(".siluet").getBoundingClientRect();
      const poly = g.querySelector(".bolge-alan").getBoundingClientRect();
      return {
        leftOver: +(sil.left - poly.left).toFixed(2),
        rightOver: +(poly.right - sil.right).toFixed(2),
        topOver: +(sil.top - poly.top).toFixed(2),
        bottomOver: +(poly.bottom - sil.bottom).toFixed(2)
      };
    })()`);
    if (rectInfo.leftOver > 2 || rectInfo.rightOver > 2 || rectInfo.topOver > 2 || rectInfo.bottomOver > 2) {
      rawOverflows.push({ id, ...rectInfo });
    }
    await new Promise((r) => setTimeout(r, 200));
    const shot = await send("Page.captureScreenshot", { format: "png" });
    const leakInfo = await ev(`(async () => {
      const load = (b64) => new Promise((res, rej) => {
        const img = new Image(); img.onload = () => res(img); img.onerror = rej;
        img.src = "data:image/png;base64," + b64;
      });
      const baseImg = await load(${JSON.stringify(baseShot.data)});
      const curImg = await load(${JSON.stringify(shot.data)});
      const hr = ${JSON.stringify(hostRect)};
      const x0 = Math.floor(hr.x), y0 = Math.floor(hr.y), w = Math.ceil(hr.w), h = Math.ceil(hr.h);
      const c1 = document.createElement("canvas"); c1.width = w; c1.height = h;
      const ctx1 = c1.getContext("2d"); ctx1.drawImage(baseImg, x0, y0, w, h, 0, 0, w, h);
      const d1 = ctx1.getImageData(0, 0, w, h).data;
      const c2 = document.createElement("canvas"); c2.width = w; c2.height = h;
      const ctx2 = c2.getContext("2d"); ctx2.drawImage(curImg, x0, y0, w, h, 0, 0, w, h);
      const d2 = ctx2.getImageData(0, 0, w, h).data;
      let count = 0;
      const samples = [];
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const r1 = d1[i], g1 = d1[i + 1], b1 = d1[i + 2];
          const r2 = d2[i], g2 = d2[i + 1], b2 = d2[i + 2];
          // Panel arka planı (silüet dışı krem alan): #fbfaf7..#f2efe9
          const isPanelBg = r1 >= 240 && g1 >= 237 && b1 >= 230;
          if (!isPanelBg) continue;
          const delta = Math.abs(r2 - r1) + Math.abs(g2 - g1) + Math.abs(b2 - b1);
          // Gerçek seçili bölge sızıntısını yakala (yarı saydam #0f6b5c yeşil ton kayması)
          const greenShift = (g2 - r2) - (g1 - r1);
          if (delta > 15 && greenShift > 8) {
            count++;
            if (samples.length < 3) samples.push({ x, y, base: [r1, g1, b1], cur: [r2, g2, b2], delta, greenShift });
          }
        }
      }
      return { count, samples };
    })()`);
    if (leakInfo.count > 0) pixelViolations.push({ id, ...leakInfo });
    // Seçimi kaldır
    await ev(`document.getElementById(${JSON.stringify(id)}).dispatchEvent(new MouseEvent("click", { bubbles: true }))`);
  }

  console.log(`[3] Ham getBoundingClientRect() (>2px, clipPath yok sayılır): ${rawOverflows.length}/${regionIds.length} bölge`);
  console.log(`[4] Gerçek piksel kırpma ihlali (17/17 bölge): ${pixelViolations.length} ihlal`);
  assert(pixelViolations.length === 0, `Silüet dışına sızan piksel bulundu: ${JSON.stringify(pixelViolations)}`);

  // C) omuz-sol + bel-sag seçili ekran görüntüleri (1280x900 + 2x yakınlaştırma)
  await ev(`
    document.getElementById("bel-sag").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    document.getElementById("omuz-sol").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    document.activeElement?.blur?.();
    window.scrollTo(0, 0);
  `);
  await new Promise((r) => setTimeout(r, 200));

  if (outDir) {
    fs.mkdirSync(outDir, { recursive: true });
    const desktopShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(outDir, "faz31-desktop-1280x900.png"), Buffer.from(desktopShot.data, "base64"));

    const zoomShot = await send("Page.captureScreenshot", {
      format: "png",
      clip: {
        x: Math.max(0, hostRect.x - 10),
        y: Math.max(0, hostRect.y + 60),
        width: Math.min(1280, hostRect.w + 20),
        height: 250,
        scale: 2
      }
    });
    fs.writeFileSync(path.join(outDir, "faz31-zoom-2x.png"), Buffer.from(zoomShot.data, "base64"));
  }

  // D) Mobil 360px yatay taşma testi
  await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 1, mobile: true });
  await new Promise((r) => setTimeout(r, 200));
  const mobile = await ev(`({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth })`);
  console.log(`[5] Mobil 360px: scrollW=${mobile.scrollW}, innerW=${mobile.innerW}`);
  assert(mobile.scrollW === mobile.innerW, `360px yatay taşma var: ${mobile.scrollW} > ${mobile.innerW}`);

  // E) Seçim varken hover geri bildirimi regresyonu (1., 2. ve 3. seçim öncesi)
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${baseUrl}/` });
  await new Promise((r) => setTimeout(r, 500));
  await ev(`document.getElementById("btn-start").click()`);
  await new Promise((r) => setTimeout(r, 250));

  const findVisibleHit = async (regionId) => ev(`(() => {
    const r = document.querySelector("#${regionId} .bolge-alan").getBoundingClientRect();
    for (let y = Math.floor(r.top) + 4; y <= Math.ceil(r.bottom) - 4; y += 3) {
      for (let x = Math.floor(r.left) + 4; x <= Math.ceil(r.right) - 4; x += 3) {
        const el = document.elementFromPoint(x, y);
        const g = el && el.closest && el.closest("g.bolge");
        if (g && g.id === "${regionId}") return { x, y };
      }
    }
    return null;
  })()`);

  const hoverCheck = async (regionId) => {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 5, y: 5 });
    await new Promise((r) => setTimeout(r, 150));
    const before = await ev(`getComputedStyle(document.querySelector("#${regionId} .bolge-alan")).fill`);
    const pt = await findVisibleHit(regionId);
    assert(pt, `Hover noktası bulunamadı: ${regionId}`);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pt.x, y: pt.y });
    await new Promise((r) => setTimeout(r, 180));
    const after = await ev(`getComputedStyle(document.querySelector("#${regionId} .bolge-alan")).fill`);
    return { regionId, before, after, changed: before !== after };
  };

  const hoverResults = [];
  hoverResults.push(await hoverCheck("ust-sirt"));
  await ev(`document.getElementById("ust-sirt").dispatchEvent(new MouseEvent("click", { bubbles: true }))`);
  hoverResults.push(await hoverCheck("bacak-sag"));
  await ev(`document.getElementById("bacak-sag").dispatchEvent(new MouseEvent("click", { bubbles: true }))`);
  hoverResults.push(await hoverCheck("omuz-sol"));
  console.log("[6] Hover kontrolü (0/1/2 seçili):", JSON.stringify(hoverResults));
  assert(hoverResults.every((h) => h.changed), `Seçim sonrası hover değişmedi: ${JSON.stringify(hoverResults)}`);

  // F) Senaryo linkleri
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${baseUrl}/?s=a` });
  await new Promise((r) => setTimeout(r, 500));
  const sA = await ev(`({ moves: [...document.querySelectorAll(".movement-name")].map(e => e.textContent.trim()), banner: document.querySelector(".safety-banner")?.textContent?.trim() || "none" })`);
  await send("Page.navigate", { url: `${baseUrl}/?s=b` });
  await new Promise((r) => setTimeout(r, 500));
  const sB = await ev(`({ moves: [...document.querySelectorAll(".movement-name")].map(e => e.textContent.trim()), banner: document.querySelector(".safety-banner-title")?.textContent?.trim() || "none" })`);
  console.log(`[7] ?s=a:`, JSON.stringify(sA));
  console.log(`[7] ?s=b:`, JSON.stringify(sB));
  assert(sA.moves.length === 3 && sA.banner === "none", "?s=a senaryosu bozuldu");
  assert(sB.moves.length === 3 && sB.banner.includes("Uyuşma"), "?s=b senaryosu bozuldu");

  console.log(`[8] Hatalar: exceptions=${exceptions.length}, consoleErrors=${consoleErrors.length}, networkFailures=${networkFailures.length}`);
  assert(exceptions.length === 0 && consoleErrors.length === 0 && networkFailures.length === 0, "Konsol veya ağ hatası bulundu");
  console.log("OK: Tüm kırpma ve regresyon kontrolleri geçti.");
} finally {
  ws.close();
  cleanup();
}
