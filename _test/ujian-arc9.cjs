/* Ujian Penukar Relief aSc v2.1 — "UI 3D Gempak" (jsdom)
   ROMBAKAN REKA BENTUK SAHAJA: CSS + fon sahaja berubah dari v2.0.2.
   jsdom TIDAK render visual — jadi ujian ini semak apa yang boleh diuji:
   pautan fon + fallback, kandungan CSS (gradien langit, awan, bayang 3D
   berlapis, butang 3D :active, header navy->teal, admin kekal gelap),
   semua id penting masih wujud, teks wajah pembeli masih tanpa jargon,
   DOM muat tanpa ralat, log masuk admin DOM masih buka dashboard, dan
   spot-check regresi penjanaan (ff42 / Jitra / Jun disekat).
   Jalankan DUA KALI: node _test/ujian-arc9.cjs
   Keluar kod 0 = semua lulus; bukan 0 = ada gagal. */
const fs = require("fs");
const crypto = require("crypto");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/dt-test-node/node_modules/jsdom");

const DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v2.1";
const DIR202 = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v2.0.2";
const ZIP_DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/";
const htmlAsal = fs.readFileSync(DIR + "/index.html", "utf8");
const cssAsal = htmlAsal.slice(htmlAsal.indexOf("<style>"), htmlAsal.indexOf("</style>"));
const URL_BAHARU = "https://script.google.com/macros/s/AKfycbwxlOftwv0LEpYh3dVtzD8w2bNDSrrrg5e73ytdnO2PBAUPmQ7vWyVk_YFW_jWhF5NM/exec";
const rozSkBuf = fs.readFileSync("/home/hatch/workspace/user/files/SK_SELAMA_2026.roz");
const rozJunBuf = fs.readFileSync("/home/hatch/workspace/user/files/SK_SELAMA_JUN_MASUK_7.40_rehat_20_kosong.roz");
const rozJitraBuf = fs.readFileSync("/home/hatch/workspace/user/files/JADUAL_WAKTU_FASA_10_EDISI_OGOS_SMK_JITRA_2026.roz");
const splSellerBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-ff42f50e.spl");
const SHA_SPL_SELLER = "ff42f50e40ef611e0c1bfdc50777a62824c4737854c2c01f7cf608abf558402e";
const SHA_ZIP = {
  "Penukar-Relief-aSc-v2.0-Komersial.zip": "5db0bd0c89f8eab5aff8aa20e6ce7d3ca5e3c682bcfb84dcc063b82c8d790dd8",
  "Penukar-Relief-aSc-v2.0.1-URL-Baharu.zip": "24ac886c41de60364917e4c082b32cb7db718cf1c2eebf8cde62451427299252",
  "Penukar-Relief-aSc-v2.0.2-Baiki-Login.zip": "0195696b1c6b7c297165b78a24bb8093209cc26cf337a6d9d866b0f066d1c0d8",
  "Penukar-Relief-aSc-v1.3-Pasang-Senyap.zip": "5e1183af986806b556d97f4b44c745d447ec2fce4e82c8ea3079656ff5d638bd",
  "Penukar-Relief-aSc-v1.2.2-Laporan-Ralat.zip": "c67b15450f32102b687bb5b690b5600f5827069a67a8d53112ad76d57fb2df2d",
  "Penukar-Relief-aSc-v1.2.1-Tahun-Sesi-SMK-Jitra.zip": "0c0e1bb12eefd7fddcc7324e78bb6bef82945212ae9c1e79003f6c842fb62803",
  "Penukar-Relief-aSc-v1.2-Roz-Sahaja.zip": "e6ad2ce801e6d52f68129df7901f480f86e80b6eebfac4c4a6995c23cfdf5be6",
  "Penukar-Relief-aSc-v1.1-Tukar-Tarikh-Sahaja.zip": "7c223f42e56b94196825c10a5760470180cab9decebf2b6c623c12c0bd49002b",
  "Penukar-Relief-aSc-v1.0-Baru.zip": "5da24a106ee574ebb78cad320a4490d8be8d25d5a6dd7fe9d7993b75bfd5922d",
  "School-Timetable-Extension-v4.13-URL-Siap.zip": "38b4f566c3344d95b88a9ad83ac004bb41fa6e005abf517290ea0ed7737c86a3"
};
const sha = (b) => crypto.createHash("sha256").update(Buffer.from(b)).digest("hex");
const slipPngBuf = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("SLIP-BAYARAN-OLOK-OLOK")]);
const slipB64Png = slipPngBuf.toString("base64");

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
function tangkapRalat(fn) { try { fn(); return null; } catch (e) { return e; } }

/* ---------- mock handle folder (pola ujian-arc7) ---------- */
class MockFileHandle {
  constructor(name, data) { this.name = name; this.kind = "file"; this._data = data ? Buffer.from(data) : null; }
  async getFile() {
    const d = this._data || Buffer.alloc(0);
    return { name: this.name, size: d.length, arrayBuffer: async () => { const c = new Uint8Array(d.length); c.set(d); return c.buffer; } };
  }
  async createWritable() {
    const self = this; const cebis = [];
    return { write: async (data) => { cebis.push(Buffer.from(data)); }, close: async () => { self._data = Buffer.concat(cebis); } };
  }
}
class MockDirHandle {
  constructor(name) { this.name = name; this.kind = "directory"; this.files = new Map(); this.perm = "granted"; }
  async requestPermission() { return this.perm; }
  async getFileHandle(name, opts) {
    if (this.files.has(name)) return this.files.get(name);
    if (opts && opts.create) { const fh = new MockFileHandle(name); this.files.set(name, fh); return fh; }
    const e = new Error("NotFoundError"); e.name = "NotFoundError"; throw e;
  }
}
function vcBaru(ralatJsdom) {
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => { const m = String((e && e.message) || e); if (m.indexOf("Window's scrollTo()") < 0) ralatJsdom.push(m); });
  return vc;
}
/* Mod Demo: WEB_APP_URL dikosongkan (pola ujian-arc7). */
function muatDomDemo() {
  const html = htmlAsal.replace(/const WEB_APP_URL = "https:\/\/[^"]*"/, 'const WEB_APP_URL = ""');
  const mockDir = new MockDirHandle("supl");
  const pickerCalls = []; const zips = []; const ralatJsdom = [];
  const dom = new JSDOM(html, {
    url: "https://example.com/", runScripts: "dangerously", pretendToBeVisual: true,
    virtualConsole: vcBaru(ralatJsdom),
    beforeParse(window) {
      window.showDirectoryPicker = async (o) => { pickerCalls.push(o || {}); return mockDir; };
      window.navigator.clipboard = { writeText: async () => true };
    }
  });
  const window = dom.window; const document = window.document;
  window.URL.createObjectURL = (blob) => { zips.push(blob); return "blob:mock"; };
  window.URL.revokeObjectURL = () => {};
  const klikAsal = window.HTMLAnchorElement.prototype.click;
  window.HTMLAnchorElement.prototype.click = function () {
    if (this.hasAttribute("download")) return;
    return klikAsal.call(this);
  };
  return { dom, window, document, ARC1: window.ARC1, mockDir, pickerCalls, zips, ralatJsdom };
}
/* Mod LIVE: WEB_APP_URL kekal; fetch di-stub OK (pola ujian-arc8). */
function muatDomLive() {
  const panggilan = []; const ralatJsdom = [];
  const dom = new JSDOM(htmlAsal, {
    url: "https://example.com/", runScripts: "dangerously", pretendToBeVisual: true,
    virtualConsole: vcBaru(ralatJsdom),
    beforeParse(window) {
      window.showDirectoryPicker = async () => { throw new Error("tiada picker dalam ujian"); };
      window.navigator.clipboard = { writeText: async () => true };
      window.fetch = async (url, opt) => {
        const rekod = { url: String(url), method: (opt && opt.method) || "GET", headers: (opt && opt.headers) || {}, body: (opt && opt.body) || "" };
        panggilan.push(rekod);
        let tindakan = "";
        try { tindakan = JSON.parse(rekod.body).tindakan; } catch (e) {}
        if (tindakan === "ping") return { json: async () => ({ ok: true, mod: "live", versi: "v2.1", pinAmaran: "" }) };
        if (tindakan === "listAll") return { json: async () => ({ ok: true, senarai: [], pinAmaran: "" }) };
        return { json: async () => ({ ok: true }) };
      };
    }
  });
  const window = dom.window; const document = window.document;
  window.URL.createObjectURL = () => "blob:mock";
  window.URL.revokeObjectURL = () => {};
  return { dom, window, document, ARC1: window.ARC1, panggilan, ralatJsdom };
}
function keBait(window, buf) { return new window.Uint8Array(buf); }
async function panggil(ARC1, tindakan, data) { return ARC1.panggilBackend(tindakan, data || {}); }

(async () => {
  console.log("== Ujian Penukar Relief aSc v2.1 (UI 3D Gempak) ==");

  /* ---------- §0 — Visual statik: fon Google + fallback ---------- */
  uji("§0 pautan Google Fonts wujud (fonts.googleapis.com css2)", /fonts\.googleapis\.com\/css2/.test(htmlAsal) && /fonts\.gstatic\.com/.test(htmlAsal));
  uji("§0 keempat-empat keluarga fon dimuat (Plus Jakarta Sans / Poppins / Inter / JetBrains Mono)",
    /Plus\+Jakarta\+Sans/.test(htmlAsal) && /family=Poppins/.test(htmlAsal) && /family=Inter/.test(htmlAsal) && /JetBrains\+Mono/.test(htmlAsal));
  uji("§0 fallback fon badan kukuh (system-ui dalam --fon-badan)", /--fon-badan:'Plus Jakarta Sans','Inter',system-ui/.test(cssAsal));
  uji("§0 fallback fon tajuk kukuh (Poppins + Plus Jakarta Sans + system-ui)", /--fon-tajuk:'Poppins','Plus Jakarta Sans',system-ui/.test(cssAsal));
  uji("§0 fallback mono kukuh (JetBrains Mono + ui-monospace + Menlo + Consolas)", /--fon-mono:'JetBrains Mono',ui-monospace,Menlo,Consolas/.test(cssAsal));

  /* ---------- §1 — Visual statik: awan cerah + kad kaca 3D ---------- */
  uji("§1 latar gradien langit biru pucat -> putih", /linear-gradient\(180deg,#bae6fd/.test(cssAsal) && /#ffffff 100%\)/.test(cssAsal));
  uji("§1 awan terapung: radial-gradient blob + @keyframes awanTerapung + body::before",
    /body::before/.test(cssAsal) && /radial-gradient\(240px 74px/.test(cssAsal) && /@keyframes awanTerapung/.test(cssAsal) && /animation:awanTerapung 30s/.test(cssAsal));
  uji("§1 awan hormat prefers-reduced-motion (animasi dimatikan)", /prefers-reduced-motion:reduce/.test(cssAsal) && /animation:none/.test(cssAsal));
  uji("§1 kad putih kaca timbul: bayang berlapis + jejari 20px + backdrop blur",
    /\.kad\{[^}]*box-shadow:0 1px 2px[^}]*0 12px 28px[^}]*0 28px 56px/.test(cssAsal) && /border-radius:20px/.test(cssAsal) && /backdrop-filter:blur\(8px\)/.test(cssAsal));
  uji("§1 header gradien navy -> teal + aksen emas", /linear-gradient\(135deg,var\(--navy\) 0%,var\(--navy2\) 55%,var\(--teal-gelap\) 100%\)/.test(cssAsal) && /border-bottom:3px solid var\(--emas\)/.test(cssAsal) && /--navy:#0b2545/.test(cssAsal));
  uji("§1 butang 3D: gradien teal + tepi bawah timbul 0 4px 0 + :active tekan ke bawah",
    /\.butang\{[^}]*linear-gradient\(180deg,#2dd4bf/.test(cssAsal) && /\.butang\{[^}]*box-shadow:0 4px 0 #115e59/.test(cssAsal) && /\.butang:active\{transform:translateY\(4px\)/.test(cssAsal));
  uji("§1 lencana langkah: label::before lencana gradien 3D", /label::before\{[^}]*linear-gradient\(180deg,#2dd4bf,#0f766e\)/.test(cssAsal) && /label::before\{[^}]*border-radius:50%/.test(cssAsal));
  uji("§1 input bayang dalam + glow fokus teal", /box-shadow:inset 0 2px 6px/.test(cssAsal) && /:focus\{[^}]*0 0 0 3px rgba\(13,148,136/.test(cssAsal));
  uji("§1 lencana status Siap bercahaya lembut", /\.tag-status\.Siap\{[^}]*box-shadow:0 0 12px rgba\(34,197,94/.test(cssAsal));
  uji("§1 semua butang kekal >=44px (butang 54px / kecil 44px / nav 52px)",
    /\.butang\{[^}]*min-height:54px/.test(cssAsal) && /\.butang\.kecil\{[^}]*min-height:44px/.test(cssAsal) && /nav button\{[^}]*min-height:52px/.test(cssAsal));

  /* ---------- §2 — Versi + cache + aliran kekal ---------- */
  uji("§2 versi app v2.1 + cache arc-relief-v2-1 (ARC_VERSI/ARC_CACHE/sw.js/tajuk)",
    htmlAsal.includes('const ARC_VERSI = "2.1"') && htmlAsal.includes('const ARC_CACHE = "arc-relief-v2-1"')
    && fs.readFileSync(DIR + "/sw.js", "utf8").includes("arc-relief-v2-1")
    && htmlAsal.includes("<title>Penukar Relief aSc (v2.1) — Komersial</title>"));
  uji("§2 manifest theme_color ikut navy header baharu (#0b2545)",
    fs.readFileSync(DIR + "/manifest.json", "utf8").includes('"theme_color":"#0b2545"')
    && htmlAsal.includes('<meta name="theme-color" content="#0b2545">'));
  uji("§2 baiki CORS v2.0.2 KEKAL: text/plain + tidak pernah reject (tiada application/json)",
    htmlAsal.includes('"text/plain"') && !htmlAsal.includes('"Content-Type":"application/json"')
    && htmlAsal.includes("Tidak dapat hubungi backend"));
  uji("§2 Code.gs sama bait dengan v2.0.2 (backend tidak disentuh)", sha(fs.readFileSync(DIR + "/Code.gs")) === sha(fs.readFileSync(DIR202 + "/Code.gs")));
  uji("§2 WEB_APP_URL baris 5 kekal (URL baharu AKfycbwxl...)", htmlAsal.includes('const WEB_APP_URL = "' + URL_BAHARU + '"'));
  uji("§2 zip lama tidak berubah (v2.0/v2.0.1/v2.0.2/v1.3/v1.2.2/v1.2.1/v1.2/v1.1/v1.0/v4.13)",
    Object.keys(SHA_ZIP).every((n) => sha(fs.readFileSync(ZIP_DIR + n)) === SHA_ZIP[n]));

  /* ---------- §3 — ID penting masih wujud ---------- */
  const ctx3 = muatDomDemo();
  const d3 = ctx3.document;
  uji("§3 DOM muat tanpa ralat jsdom", ctx3.ralatJsdom.length === 0, ctx3.ralatJsdom.join(" | ").slice(0, 200));
  uji("§3 id admin wujud (linkAdmin / pinAdmin2 / btnLoginAdmin2 / adminDash)",
    !!d3.getElementById("linkAdmin") && !!d3.getElementById("pinAdmin2") && !!d3.getElementById("btnLoginAdmin2") && !!d3.getElementById("adminDash"));
  uji("§3 id pembeli wujud (btnHantarBeli 'Hantar' / btnCariAmbil 'Semak Status')",
    !!d3.getElementById("btnHantarBeli") && d3.getElementById("btnHantarBeli").textContent.trim() === "Hantar"
    && !!d3.getElementById("btnCariAmbil") && d3.getElementById("btnCariAmbil").textContent.trim() === "Semak Status");
  uji("§3 id aliran pembeli/admin lain wujud (failRozBeli / kodBeli / failSlipBeli / kodAmbil / senaraiAmbil / badanJadual / btnJanaAdmin2)",
    ["failRozBeli", "kodBeli", "failSlipBeli", "kodAmbil", "senaraiAmbil", "badanJadual", "btnJanaAdmin2"].every((id) => !!d3.getElementById(id)));

  /* ---------- §4 — Wajah pembeli masih tanpa jargon ---------- */
  const teksPembeli = d3.getElementById("wajahPembeli").textContent || "";
  uji("§4 wajah pembeli TIADA 'main.spl'", teksPembeli.indexOf("main.spl") < 0);
  uji("§4 wajah pembeli TIADA '.rox'", teksPembeli.indexOf(".rox") < 0);
  uji("§4 wajah pembeli TIADA 'Mod A'", teksPembeli.indexOf("Mod A") < 0);
  uji("§4 wajah pembeli TIADA 'ff42'", teksPembeli.indexOf("ff42") < 0);

  /* ---------- §5 — Wajah admin MASIH tema gelap (hacker) ---------- */
  const cssAdmin = cssAsal.slice(cssAsal.indexOf("#wajahAdmin"));
  uji("§5 admin latar gelap: #wajahAdmin #050805 + kad #0a120a",
    /#wajahAdmin\{[^}]*background:#050805/.test(cssAsal) && /#wajahAdmin \.kad\{background:#0a120a/.test(cssAsal));
  uji("§5 admin grid samar + glow neon hijau", /#wajahAdmin\{[^}]*linear-gradient\(rgba\(0,255,65/.test(cssAsal) && /0 0 24px rgba\(74,222,128/.test(cssAsal));
  uji("§5 admin tajuk monospace bercahaya (JetBrains Mono + text-shadow hijau)",
    cssAdmin.includes("var(--fon-mono)") && /text-shadow:0 0 12px rgba\(0,255,65/.test(cssAdmin));
  uji("§5 admin butang hacker 3D timbul + glow + :active tekan",
    /#wajahAdmin \.butang\{[^}]*linear-gradient\(180deg,#22c55e,#166534\)/.test(cssAsal)
    && /#wajahAdmin \.butang\{[^}]*box-shadow:0 4px 0 #052e16/.test(cssAsal)
    && /#wajahAdmin \.butang:active\{transform:translateY\(4px\)/.test(cssAsal));

  /* ---------- §6 — Aliran komersial hidup: Siap -> Pasang ke aSc / Muat Turun Fail ---------- */
  const ctx6 = muatDomDemo();
  const A6 = ctx6.ARC1, d6 = ctx6.document;
  await panggil(A6, "submit", { kod: "KBA1008", namaPendek: "SK SELAMA", namaFail: "SK_SELAMA_2026.roz", rozB64: A6.baitKeB64(keBait(ctx6.window, rozSkBuf)), slipB64: slipB64Png, slipNama: "slip-bayaran.png", slipMime: "image/png" });
  d6.getElementById("linkAdmin").click();
  await tidur(50);
  d6.getElementById("pinAdmin2").value = "202020";
  d6.getElementById("btnLoginAdmin2").click();
  const loginOk6 = await tunggu(() => !d6.getElementById("adminDash").classList.contains("sembunyi"), 3000);
  uji("§6 log masuk admin DOM (demo) masih buka dashboard", loginOk6);
  const btnJanaBaris = Array.from(d6.querySelectorAll("#badanJadual button")).find((b) => b.textContent === "Jana");
  uji("§6 jadual admin ada butang Jana", !!btnJanaBaris);
  if (btnJanaBaris) {
    btnJanaBaris.click();
    await tunggu(() => !d6.getElementById("janaBox2").classList.contains("sembunyi"), 3000);
    d6.getElementById("btnJanaAdmin2").click();
    const siap6 = await tunggu(() => /Siap/.test(d6.getElementById("statusJanaAdmin2").textContent || ""), 5000);
    uji("§6 admin Jana -> Siap", siap6, (d6.getElementById("statusJanaAdmin2").textContent || "").slice(0, 120));
  } else { uji("§6 admin Jana -> Siap", false, "tiada butang Jana"); }
  d6.getElementById("btnKembaliPembeli").click();
  await tidur(50);
  d6.getElementById("kodAmbil").value = "KBA1008";
  d6.getElementById("btnCariAmbil").click();
  const siapNampak = await tunggu(() => /Siap/.test(d6.getElementById("senaraiAmbil").textContent || ""), 3000);
  uji("§6 pembeli Semak Status -> rekod Siap tersenarai", siapNampak, (d6.getElementById("senaraiAmbil").textContent || "").slice(0, 120));
  const btnPasang = Array.from(d6.querySelectorAll("#senaraiAmbil button")).find((b) => b.textContent === "Pasang ke aSc");
  const btnMuat = Array.from(d6.querySelectorAll("#senaraiAmbil button")).find((b) => b.textContent === "Muat Turun Fail");
  uji("§6 rekod Siap ada butang Pasang ke aSc + Muat Turun Fail", !!btnPasang && !!btnMuat);

  /* ---------- §7 — Log masuk admin LIVE (mock fetch OK) + lencana v2.1 ---------- */
  const ctx7 = muatDomLive();
  const d7 = ctx7.document;
  uji("§7 DOM live muat tanpa ralat jsdom", ctx7.ralatJsdom.length === 0, ctx7.ralatJsdom.join(" | ").slice(0, 200));
  const lencanaOk = await tunggu(() => (d7.getElementById("lencanaMod").textContent || "").indexOf("Komersial v2.1") >= 0, 3000);
  uji("§7 lencana live 'Dalam talian — Komersial v2.1'", lencanaOk, "lencana: '" + (d7.getElementById("lencanaMod").textContent || "") + "'");
  d7.getElementById("linkAdmin").click();
  d7.getElementById("pinAdmin2").value = "202020";
  d7.getElementById("btnLoginAdmin2").click();
  const buka7 = await tunggu(() => !d7.getElementById("adminDash").classList.contains("sembunyi"), 3000);
  uji("§7 klik Log Masuk (backend OK) -> dashboard admin TERBUKA", buka7);
  uji("§7 borang log masuk disembunyikan selepas berjaya", d7.getElementById("adminLogin2").classList.contains("sembunyi"));
  uji("§7 panggilan listAll guna text/plain + PIN 202020 (CORS kekal)", ctx7.panggilan.some((p) => p.headers["Content-Type"] === "text/plain" && p.body.indexOf('"tindakan":"listAll"') >= 0 && p.body.indexOf('"pin":"202020"') >= 0), JSON.stringify(ctx7.panggilan.map((p) => p.body)));

  /* ---------- §8 — Spot-check regresi penjanaan ---------- */
  const A0 = ctx3.ARC1;
  uji("§8 versiApp 2.1 + cacheApp arc-relief-v2-1", A0.versiApp === "2.1" && A0.cacheApp === "arc-relief-v2-1", A0.versiApp + " / " + A0.cacheApp);
  const j1 = A0.janaDariRoz(keBait(ctx3.window, rozSkBuf), new Date(2026, 11, 1), 1796574773);
  uji("§8 regresi: SK SELAMA 1/12/2026 SAMA BAIK ff42", j1.mod === "A" && sha(j1.spl) === SHA_SPL_SELLER, sha(j1.spl).slice(0, 16));
  const dataJitra = A0.huraiRoz(keBait(ctx3.window, rozJitraBuf));
  uji("§8 regresi: Jitra hurai 81/42/34/35", dataJitra.guru.length === 81 && dataJitra.subjek.length === 42 && dataJitra.kelas.length === 34 && dataJitra.bilik.length === 35, [dataJitra.guru.length, dataJitra.subjek.length, dataJitra.kelas.length, dataJitra.bilik.length].join("/"));
  const dataJun = A0.huraiRoz(keBait(ctx3.window, rozJunBuf));
  const errJun = tangkapRalat(() => A0.semakAdaGuru(dataJun));
  uji("§8 regresi: Jun masih disekat (TIADA_GURU)", !!errJun && errJun.arcKod === "TIADA_GURU");

  console.log("\n== RINGKASAN v2.1 (arc9): " + LULUS + " lulus, " + GAGAL + " gagal ==");
  if (GAGAL > 0) { console.log("GAGAL:\n- " + gagalButir.join("\n- ")); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error("RANAP:", e && e.stack || e); process.exit(2); });
