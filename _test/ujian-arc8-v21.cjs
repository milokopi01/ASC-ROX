/* Ujian Penukar Relief aSc v2.1 — Baiki CORS + ralat senyap (jsdom) [SALINAN -v21 dari ujian-arc8.cjs v2.0.2: DIR dihalakan ke kod v2.1; jangkaan versi/cache dikemas kini ke v2.1 / arc-relief-v2-1; Code.gs KEKAL sama bait v2.0.1 — semakan Code.gs tidak diubah]
   Punca: arcPanggilBackend guna Content-Type application/json sejak v1.0
   (app lama v4.13 guna text/plain). application/json cetuskan preflight
   CORS (OPTIONS) yang Apps Script tolak, jadi fetch() throw dalam pelayar
   sebenar — dan pengendali Log Masuk tiada try/catch, jadi kegagalan itu
   senyap: tiada dashboard, tiada mesej ralat. Ujian pelayar live 8/12/2026
   sahkan gejala ini (klik Log Masuk 3 kali, tiada apa berlaku).
   Baiki: (1) Content-Type text/plain; (2) arcPanggilBackend TIDAK PERNAH
   reject — semua kegagalan dipulangkan sebagai {ok:false, ralat}.
   Jalankan DUA KALI: node _test/ujian-arc8-v21.cjs
   Keluar kod 0 = semua lulus; bukan 0 = ada gagal. */
const fs = require("fs");
const crypto = require("crypto");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/dt-test-node/node_modules/jsdom");

const DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v2.1";
const ZIP_DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/";
const htmlAsal = fs.readFileSync(DIR + "/index.html", "utf8");
const SHA_ZIP_V201 = "24ac886c41de60364917e4c082b32cb7db718cf1c2eebf8cde62451427299252";
const sha = (b) => crypto.createHash("sha256").update(Buffer.from(b)).digest("hex");

let LULUS = 0, GAGAL = 0;
const gagalButir = [];
function uji(nama, syarat, butir) {
  if (syarat) { LULUS++; console.log("  LULUS  " + nama); }
  else { GAGAL++; gagalButir.push(nama + (butir ? " — " + butir : "")); console.log("  GAGAL  " + nama + (butir ? " — " + butir : "")); }
}
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
async function tunggu(fn, ms) {
  const akhir = Date.now() + (ms || 3000);
  while (Date.now() < akhir) { try { if (fn()) return true; } catch (e) {} await tidur(25); }
  try { return !!fn(); } catch (e) { return false; }
}

/* ---------- muat DOM (mod LIVE: WEB_APP_URL kekal; fetch di-stub) ---------- */
function muatDom(pilihan) {
  pilihan = pilihan || {};
  const html = pilihan.demo
    ? htmlAsal.replace(/const WEB_APP_URL = "https:\/\/[^"]*"/, 'const WEB_APP_URL = ""')
    : htmlAsal;
  const panggilan = [];
  const vc = new VirtualConsole();
  const ralatJsdom = [];
  vc.on("jsdomError", (e) => { const m = String((e && e.message) || e); if (m.indexOf("Window's scrollTo()") < 0) ralatJsdom.push(m); });
  const dom = new JSDOM(html, {
    url: "https://example.com/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.showDirectoryPicker = async () => { throw new Error("tiada picker dalam ujian"); };
      window.navigator.clipboard = { writeText: async () => true };
      window.fetch = async (url, opt) => {
        const rekod = { url: String(url), method: (opt && opt.method) || "GET", headers: (opt && opt.headers) || {}, body: (opt && opt.body) || "" };
        panggilan.push(rekod);
        const mod = pilihan.fetchMod || "ok";
        if (mod === "gagal") throw new TypeError("Failed to fetch");
        if (mod === "bukanJson") return { json: async () => { throw new SyntaxError("Unexpected token < in JSON"); } };
        if (mod === "pinSalah") return { json: async () => ({ ok: false, ralat: "PIN salah." }) };
        let tindakan = "";
        try { tindakan = JSON.parse(rekod.body).tindakan; } catch (e) {}
        if (tindakan === "ping") return { json: async () => ({ ok: true, mod: "live", versi: "v2.1", pinAmaran: "" }) };
        if (tindakan === "listAll") return { json: async () => ({ ok: true, senarai: [], pinAmaran: "" }) };
        return { json: async () => ({ ok: true }) };
      };
    }
  });
  const window = dom.window;
  const document = window.document;
  window.URL.createObjectURL = () => "blob:mock";
  window.URL.revokeObjectURL = () => {};
  return { dom, window, document, ARC1: window.ARC1, panggilan, ralatJsdom };
}

(async () => {
  console.log("== Ujian Penukar Relief aSc v2.1 (CORS + ralat senyap) [arc8-v21] ==");

  /* ---------- §0 — Statik: baiki betul, backend tidak berubah ---------- */
  const kodHtml = htmlAsal;
  const fnPanggil = kodHtml.slice(kodHtml.indexOf("function arcPanggilBackend"), kodHtml.indexOf("/* --- Backend demo"));
  uji("§0 arcPanggilBackend guna Content-Type text/plain", fnPanggil.indexOf('"text/plain"') >= 0, fnPanggil.slice(0, 120));
  uji("§0 tiada header application/json dalam kod (sebutan dalam komen dibenarkan)", kodHtml.indexOf('"Content-Type":"application/json"') < 0);
  uji("§0 arcPanggilBackend ada .catch -> {ok:false, ralat}", fnPanggil.indexOf(".catch") >= 0 && fnPanggil.indexOf("Tidak dapat hubungi backend") >= 0);
  uji("§0 sw.js + ARC_CACHE = arc-relief-v2-1", fs.readFileSync(DIR + "/sw.js", "utf8").includes("arc-relief-v2-1") && kodHtml.includes('ARC_CACHE = "arc-relief-v2-1"'));
  uji("§0 Code.gs sama bait dengan v2.0.1 (backend tidak berubah)", sha(fs.readFileSync(DIR + "/Code.gs")) === sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v2.0.1/Code.gs")));
  uji("§0 zip v2.0.1 tidak berubah", sha(fs.readFileSync(ZIP_DIR + "Penukar-Relief-aSc-v2.0.1-URL-Baharu.zip")) === SHA_ZIP_V201);

  /* ---------- §1 — arcPanggilBackend TIDAK PERNAH reject ---------- */
  const ctx1 = muatDom({ fetchMod: "gagal" });
  let hasilGagal = null, tolakGagal = false;
  try { hasilGagal = await ctx1.ARC1.panggilBackend("listAll", { pin: "202020" }); }
  catch (e) { tolakGagal = true; }
  uji("§1 fetch gagal (CORS) -> panggilBackend RESOLVE, bukan reject", !tolakGagal && hasilGagal !== null, tolakGagal ? "promise reject" : JSON.stringify(hasilGagal));
  uji("§1 fetch gagal -> {ok:false, ralat 'Tidak dapat hubungi backend'}", hasilGagal && hasilGagal.ok === false && /Tidak dapat hubungi backend/.test(hasilGagal.ralat || ""), JSON.stringify(hasilGagal));
  uji("§1 panggilan listAll guna text/plain + POST (ping mula juga text/plain)", ctx1.panggilan.some((p) => p.method === "POST" && p.headers["Content-Type"] === "text/plain" && p.body.indexOf('"tindakan":"listAll"') >= 0) && ctx1.panggilan.every((p) => p.headers["Content-Type"] === "text/plain"), JSON.stringify(ctx1.panggilan));
  const ctx1b = muatDom({ fetchMod: "bukanJson" });
  let hasilHtml = null, tolakHtml = false;
  try { hasilHtml = await ctx1b.ARC1.panggilBackend("ping", {}); }
  catch (e) { tolakHtml = true; }
  uji("§1 respons bukan JSON (halaman ralat HTML) -> {ok:false}, bukan reject", !tolakHtml && hasilHtml && hasilHtml.ok === false, JSON.stringify(hasilHtml));

  /* ---------- §2 — Log masuk dengan backend gagal: ralat NAMPAK, bukan senyap ---------- */
  const ctx2 = muatDom({ fetchMod: "gagal" });
  const d2 = ctx2.document;
  uji("§2 DOM muat tanpa ralat jsdom", ctx2.ralatJsdom.length === 0, ctx2.ralatJsdom.join(" | ").slice(0, 200));
  d2.getElementById("linkAdmin").click();
  d2.getElementById("pinAdmin2").value = "202020";
  d2.getElementById("btnLoginAdmin2").click();
  const nampak2 = await tunggu(() => (d2.getElementById("statusAdmin2").textContent || "").length > 0, 3000);
  uji("§2 klik Log Masuk (backend gagal) -> mesej ralat MUNCUL", nampak2, "statusAdmin2: '" + (d2.getElementById("statusAdmin2").textContent || "") + "'");
  uji("§2 mesej ralat sebut 'Tidak dapat hubungi backend'", /Tidak dapat hubungi backend/.test(d2.getElementById("statusAdmin2").textContent || ""));
  uji("§2 dashboard kekal tersembunyi bila backend gagal", d2.getElementById("adminDash").classList.contains("sembunyi") && !d2.getElementById("adminLogin2").classList.contains("sembunyi"));

  /* ---------- §3 — Log masuk dengan backend OK: dashboard terbuka ---------- */
  const ctx3 = muatDom({ fetchMod: "ok" });
  const d3 = ctx3.document;
  d3.getElementById("linkAdmin").click();
  d3.getElementById("pinAdmin2").value = "202020";
  d3.getElementById("btnLoginAdmin2").click();
  const buka3 = await tunggu(() => !d3.getElementById("adminDash").classList.contains("sembunyi"), 3000);
  uji("§3 klik Log Masuk (backend OK) -> dashboard admin TERBUKA", buka3);
  uji("§3 borang log masuk disembunyikan selepas berjaya", d3.getElementById("adminLogin2").classList.contains("sembunyi"));
  uji("§3 panggilan listAll guna text/plain + PIN 202020", ctx3.panggilan.some((p) => p.headers["Content-Type"] === "text/plain" && p.body.indexOf('"tindakan":"listAll"') >= 0 && p.body.indexOf('"pin":"202020"') >= 0), JSON.stringify(ctx3.panggilan.map((p) => p.body)));
  const ctx3b = muatDom({ fetchMod: "pinSalah" });
  const d3b = ctx3b.document;
  d3b.getElementById("linkAdmin").click();
  d3b.getElementById("pinAdmin2").value = "111111";
  d3b.getElementById("btnLoginAdmin2").click();
  const nampak3b = await tunggu(() => (d3b.getElementById("statusAdmin2").textContent || "").length > 0, 3000);
  uji("§3 PIN salah -> mesej 'PIN salah.' ditunjuk", nampak3b && /PIN salah/.test(d3b.getElementById("statusAdmin2").textContent || ""), "statusAdmin2: '" + (d3b.getElementById("statusAdmin2").textContent || "") + "'");

  /* ---------- §4 — Regresi spot-check: mod Demo tidak terjejas ---------- */
  const ctx4 = muatDom({ demo: true });
  const A4 = ctx4.ARC1;
  uji("§4 versiApp 2.1 + cacheApp arc-relief-v2-1", A4.versiApp === "2.1" && A4.cacheApp === "arc-relief-v2-1", A4.versiApp + " / " + A4.cacheApp);
  const demoOk = await A4.panggilBackend("listAll", { pin: "202020" });
  uji("§4 mod Demo: listAll PIN 202020 masih OK", demoOk.ok === true && Array.isArray(demoOk.senarai), JSON.stringify(demoOk).slice(0, 100));
  const demoSalah = await A4.panggilBackend("listAll", { pin: "111111" });
  uji("§4 mod Demo: listAll PIN salah masih ditolak", demoSalah.ok === false);

  console.log("\n== RINGKASAN v2.1 (arc8-v21): " + LULUS + " lulus, " + GAGAL + " gagal ==");
  if (GAGAL > 0) { console.log("GAGAL: " + gagalButir.join(" | ")); process.exit(1); }
})();
