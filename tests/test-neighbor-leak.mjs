/*
 * Komşu bölge sızma testi (360x740 mobil emülasyon).
 * 10 komşu çiftin ortak sınır çizgisinin her iki tarafına 3 px ve 5 px içeri
 * elementFromPoint() atar; dönen kimliğin beklenen bölgeyle eşleştiğini doğrular.
 *
 * Çalıştırma: node tests/test-neighbor-leak.mjs
 */

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const { REGION_AREAS } = await import(pathToFileURL(path.join(repoRoot, "js/govde.js")).href);

const parsePoly = (s) => s.trim().split(/\s+/).map((p) => {
  const [x, y] = p.split(",").map(Number);
  return { x, y };
});
const byId = Object.fromEntries(REGION_AREAS.map((r) => [r.id, parsePoly(r.points)]));

/*
 * İki poligon arasındaki ortak yatay/dikey kenar segmentini bulur.
 * Dönen nesne: { orientation: "h" | "v", pos, start, end, normalA }
 */
function findSharedEdge(idA, idB) {
  const aPts = byId[idA];
  const bPts = byId[idB];
  const eps = 0.01;

  for (let i = 0; i < aPts.length; i++) {
    const a1 = aPts[i];
    const a2 = aPts[(i + 1) % aPts.length];
    const isH = Math.abs(a1.y - a2.y) < eps;
    const isV = Math.abs(a1.x - a2.x) < eps;
    if (!isH && !isV) continue;

    for (let j = 0; j < bPts.length; j++) {
      const b1 = bPts[j];
      const b2 = bPts[(j + 1) % bPts.length];

      if (isH && Math.abs(b1.y - b2.y) < eps && Math.abs(a1.y - b1.y) < eps) {
        const start = Math.max(Math.min(a1.x, a2.x), Math.min(b1.x, b2.x));
        const end = Math.min(Math.max(a1.x, a2.x), Math.max(b1.x, b2.x));
        if (end - start > 1) {
          const avgYA = aPts.reduce((s, p) => s + p.y, 0) / aPts.length;
          return { orientation: "h", pos: a1.y, start, end, dirA: avgYA < a1.y ? -1 : 1 };
        }
      }
      if (isV && Math.abs(b1.x - b2.x) < eps && Math.abs(a1.x - b1.x) < eps) {
        const start = Math.max(Math.min(a1.y, a2.y), Math.min(b1.y, b2.y));
        const end = Math.min(Math.max(a1.y, a2.y), Math.max(b1.y, b2.y));
        if (end - start > 1) {
          const avgXA = aPts.reduce((s, p) => s + p.x, 0) / aPts.length;
          return { orientation: "v", pos: a1.x, start, end, dirA: avgXA < a1.x ? -1 : 1 };
        }
      }
    }
  }
  return null;
}

const PAIRS = [
  ["bas", "boyun"],
  ["boyun", "omuz-sag"],
  ["boyun", "omuz-sol"],
  ["omuz-sag", "ust-sirt"],
  ["omuz-sol", "ust-sirt"],
  ["bel-sag", "bel-sol"],
  ["elbilegi-sag", "el-sag"],
  ["elbilegi-sol", "el-sol"],
  ["bacak-sag", "ayak-sag"],
  ["bacak-sol", "ayak-sol"]
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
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
  res.writeHead(200, { "Content-Type": MIME[path.extname(fullPath)] || "application/octet-stream" });
  fs.createReadStream(fullPath).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

const chromeCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium"
];
const chromePath = chromeCandidates.find((p) => fs.existsSync(p));
const profileDir = path.join(repoRoot, ".tmp-leak-profile");
fs.mkdirSync(profileDir, { recursive: true });
const cdpPort = 9470 + Math.floor(Math.random() * 100);
const cp = spawn(chromePath, [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  `--remote-debugging-port=${cdpPort}`,
  `--user-data-dir=${profileDir}`,
  "--window-size=360,740",
  "about:blank"
], { stdio: "ignore" });

const cleanup = () => {
  try { cp.kill(); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
};
process.on("exit", cleanup);

let tabs;
for (let i = 0; i < 30; i++) {
  try { const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`); if (r.ok) { tabs = await r.json(); break; } } catch {}
  await new Promise((r) => setTimeout(r, 200));
}
const ws = new WebSocket((tabs.find((t) => t.type === "page") || tabs[0]).webSocketDebuggerUrl);
await new Promise((r) => ws.onopen = r);
let mid = 0;
const pend = new Map();
ws.onmessage = (e) => {
  const d = JSON.parse(e.data);
  if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result); pend.delete(d.id); }
};
const send = (m, p = {}) => new Promise((r) => { pend.set(++mid, r); ws.send(JSON.stringify({ id: mid, method: m, params: p })); });
const ev = async (expr) => {
  const res = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.text);
  return res.result.value;
};

try {
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 1, mobile: true });
  await send("Page.navigate", { url: `${baseUrl}/` });
  await new Promise((r) => setTimeout(r, 500));
  await ev(`document.getElementById("btn-start").click()`);
  await new Promise((r) => setTimeout(r, 250));

  const pairDefs = PAIRS.map(([a, b]) => {
    const edge = findSharedEdge(a, b);
    if (!edge) throw new Error(`Ortak kenar bulunamadı: ${a} / ${b}`);
    return { a, b, edge };
  });

  const results = await ev(`(() => {
    const svg = document.querySelector(".body-svg");
    const r = svg.getBoundingClientRect();
    const vbX = 74, vbY = 12, vbW = 128, vbH = 345;
    const toScreen = (vx, vy) => ({
      sx: r.left + ((vx - vbX) / vbW) * r.width,
      sy: r.top + ((vy - vbY) / vbH) * r.height
    });
    const hitAt = (sx, sy) => {
      const el = document.elementFromPoint(sx, sy);
      if (!el) return null;
      const g = el.closest && el.closest("g.bolge");
      if (g) return { id: g.id, layer: "bolge" };
      if (el.classList && el.classList.contains("dokunma-alani")) {
        return { id: el.dataset.region, layer: "dokunma" };
      }
      return { id: el.tagName, layer: "other" };
    };

    const defs = ${JSON.stringify(pairDefs)};
    const rows = [];
    for (const { a, b, edge } of defs) {
      const midAlong = (edge.start + edge.end) / 2;
      const p0 = edge.orientation === "h"
        ? toScreen(midAlong, edge.pos)
        : toScreen(edge.pos, midAlong);

      for (const side of ["a", "b"]) {
        const expected = side === "a" ? a : b;
        const sign = side === "a" ? edge.dirA : -edge.dirA;
        for (const dist of [3, 5]) {
          const sx = edge.orientation === "v" ? p0.sx + sign * dist : p0.sx;
          const sy = edge.orientation === "h" ? p0.sy + sign * dist : p0.sy;
          const hit = hitAt(sx, sy);
          rows.push({
            pair: a + "/" + b,
            point: (side === "a" ? a : b) + " +" + dist + "px (" + Math.round(sx) + "," + Math.round(sy) + ")",
            expected,
            actual: hit ? hit.id : "null",
            layer: hit ? hit.layer : "none",
            pass: !!hit && hit.id === expected
          });
        }
      }
    }
    return rows;
  })()`);

  const fails = results.filter((r) => !r.pass);
  console.log(JSON.stringify({ total: results.length, passed: results.length - fails.length, failed: fails.length, results }, null, 2));
  if (fails.length > 0) {
    process.exitCode = 1;
  }
} finally {
  ws.close();
  cleanup();
}
