/* Ujian Penukar Relief aSc v2.0 — Komersial (SALINAN -v20 dari ujian-arc6.cjs):
   Pasang Senyap + Penjana Universal (jsdom). DIR dihalakan ke kod v2.0;
   jangkaan versi v2.0/cache arc-relief-v2-0; Code.gs v2.0 disemak
   kandungannya (tulis semula penuh — BUKAN banding dengan v1.2.2); §11
   (Portal) ditulis semula ke aliran komersial (Portal lama DIBUANG —
   diganti wajah pembeli + wajah admin; Alatan Admin tabRoz/tabTerus kekal).
   JANGAN uji dengan URL live sebenar — mock sahaja (showDirectoryPicker,
   handle folder dalam memori, fetch, clipboard, createObjectURL).
   Jalankan DUA KALI: node _test/ujian-arc6-v20.cjs
   Keluar kod 0 = semua lulus; bukan 0 = ada gagal.
   Regresi penuh kekal dalam ujian-arc3/arc4/arc5 (salinan -v20 dihalakan
   ke kod v2.0) — arc6 hanya buat spot-check regresi (§10). */
const fs = require("fs");
const crypto = require("crypto");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/dt-test-node/node_modules/jsdom");

const DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v2.0";
// v2.0: DIR122 (rujukan v1.2.2) DIBUANG — Code.gs v2.0 tulis semula penuh, tidak lagi dibanding dengan v1.2.2.
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const rozSkBuf = fs.readFileSync("/home/hatch/workspace/user/files/SK_SELAMA_2026.roz");
const rozJunBuf = fs.readFileSync("/home/hatch/workspace/user/files/SK_SELAMA_JUN_MASUK_7.40_rehat_20_kosong.roz");
const rozJitraBuf = fs.readFileSync("/home/hatch/workspace/user/files/JADUAL_WAKTU_FASA_10_EDISI_OGOS_SMK_JITRA_2026.roz");
const splSellerBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-ff42f50e.spl");
const SHA_SPL_SELLER = "ff42f50e40ef611e0c1bfdc50777a62824c4737854c2c01f7cf608abf558402e";
const SHA_ZIP_V10 = "5da24a106ee574ebb78cad320a4490d8be8d25d5a6dd7fe9d7993b75bfd5922d";
const SHA_ZIP_V11 = "7c223f42e56b94196825c10a5760470180cab9decebf2b6c623c12c0bd49002b";
const SHA_ZIP_V12 = "e6ad2ce801e6d52f68129df7901f480f86e80b6eebfac4c4a6995c23cfdf5be6";
const SHA_ZIP_V121 = "0c0e1bb12eefd7fddcc7324e78bb6bef82945212ae9c1e79003f6c842fb62803";
const SHA_ZIP_V122 = "c67b15450f32102b687bb5b690b5600f5827069a67a8d53112ad76d57fb2df2d";
const SHA_ZIP_V413 = "38b4f566c3344d95b88a9ad83ac004bb41fa6e005abf517290ea0ed7737c86a3";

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
function tangkapRalat(fn) {
  try { fn(); return null; } catch (e) { return e; }
}
async function tangkapRalatAsync(fn) {
  try { await fn(); return null; } catch (e) { return e; }
}

/* ---------- mock handle folder (File System Access API, dalam memori) ---------- */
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
    const e = new Error("A requested file or directory could not be found at the time an operation was processed.");
    e.name = "NotFoundError"; throw e;
  }
}
class MockDirRosak extends MockDirHandle {
  async getFileHandle(name, opts) {
    if (this.files.has(name)) return this.files.get(name);
    if (opts && opts.create) {
      return { name: name, kind: "file", getFile: async () => ({ name: name, size: 0, arrayBuffer: async () => new ArrayBuffer(0) }),
        createWritable: async () => { throw new Error("Disk penuh (olok-olok)"); } };
    }
    const e = new Error("A requested file or directory could not be found at the time an operation was processed.");
    e.name = "NotFoundError"; throw e;
  }
}
function failLama(dir, nama, bait) { dir.files.set(nama, new MockFileHandle(nama, bait)); }
function cariSandaran(dir, asas) {
  for (const k of dir.files.keys()) if (new RegExp("^" + asas.replace(".", "\\.") + "\\.sandaran-\\d{8}-\\d{6}$").test(k)) return k;
  return null;
}

/* ---------- muat DOM ---------- */
function muatDom(pilihan) {
  pilihan = pilihan || {};
  const mockDir = pilihan.dirRosak ? new MockDirRosak("supl") : new MockDirHandle("supl");
  if (pilihan.perm) mockDir.perm = pilihan.perm;
  const pickerCalls = [];
  const zips = [];
  const vc = new VirtualConsole();
  const ralatJsdom = [];
  // NOTA harness (pola ujian-arc7.cjs): jsdom tidak laksana window.scrollTo()
  // — dilapor sebagai jsdomError walaupun app sudah bungkusnya dalam
  // try/catch (arcTunjukWajah panggil scrollTo semasa muat). Mesej itu sahaja
  // ditapis (bukan ralat app).
  vc.on("jsdomError", (e) => { const m = String((e && e.message) || e); if (m.indexOf("Window's scrollTo()") < 0) ralatJsdom.push(m); });
  const dom = new JSDOM(html, {
    url: "https://example.com/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.fetch = async () => ({ json: async () => ({ ok: true, mod: "mock" }) });
      if (pilihan.picker !== false) {
        window.showDirectoryPicker = async (o) => {
          pickerCalls.push(o || {});
          if (pilihan.pilihBatal) { const e = new Error("The user aborted a request."); e.name = "AbortError"; throw e; }
          return mockDir;
        };
      }
    }
  });
  const window = dom.window;
  const document = window.document;
  window.URL.createObjectURL = (blob) => { zips.push(blob); return "blob:mock"; };
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {};
  return { dom, window, document, ARC1: window.ARC1, mockDir, pickerCalls, zips, ralatJsdom };
}
function failKeInput(window, inputEl, buf, nama) {
  const f = new window.File([new window.Uint8Array(buf)], nama);
  Object.defineProperty(inputEl, "files", { value: [f], configurable: true });
  inputEl.dispatchEvent(new window.Event("change"));
}
const keBait = (window, buf) => new window.Uint8Array(buf);
async function janaUI(ctx, tarikhISO) {
  const { window, document } = ctx;
  failKeInput(window, document.getElementById("failRozUtama"), rozSkBuf, "SK_SELAMA_2026.roz");
  const aktif = await tunggu(() => document.getElementById("btnJanaRoz").disabled === false);
  if (!aktif) return false;
  document.getElementById("tarikhMulaRoz").value = tarikhISO;
  document.getElementById("btnJanaRoz").click();
  return true;
}

(async () => {
  console.log("== Ujian Penukar Relief aSc v2.0 — Komersial (Pasang Senyap + Penjana Universal) ==");

  /* ---------- §0 — Muat + versi + pakej lama tidak berubah ---------- */
  const ctx0 = muatDom({ picker: true });
  const ARC0 = ctx0.ARC1;
  uji("ARC1 dimuat (tiada ralat jsdom)", !!ARC0 && ctx0.ralatJsdom.length === 0, ctx0.ralatJsdom.join(" | ").slice(0, 300));
  uji("versiApp 2.0 + cacheApp arc-relief-v2-0", ARC0.versiApp === "2.0" && ARC0.cacheApp === "arc-relief-v2-0", String(ARC0.versiApp) + " / " + String(ARC0.cacheApp));
  uji("tajuk v2.0 Komersial", /<title>Penukar Relief aSc \(v2\.0\) — Komersial<\/title>/.test(html));
  uji("sw.js cache baharu arc-relief-v2-0", fs.readFileSync(DIR + "/sw.js", "utf8").includes("arc-relief-v2-0"));
  // v2.0: Code.gs tulis semula PENUH — semak kandungannya terus.
  uji("Code.gs v2.0: tab 'admin key' + getSlip + SLIP_ID/SLIP_NAMA + Slip-Bayaran + had slip 5MB + ping v2.0",
    (() => { const gs = fs.readFileSync(DIR + "/Code.gs", "utf8"); return gs.includes("admin key") && gs.includes("getSlip") && gs.includes("SLIP_ID") && gs.includes("SLIP_NAMA") && gs.includes("Slip-Bayaran") && gs.includes("HAD_SLIP_BAIT") && gs.includes("versi: 'v2.0'"); })());
  uji("index.html baris 5 = WEB_APP_URL tepat", /^<script>const WEB_APP_URL = "https:\/\/script\.google\.com\/macros\/s\/AKfycbzQGUgw2JRBFlp3Ftq05KYbP2fv2tPqsFnioLc3TGKyPTmAT2ZocZhr4TBLixZFcTsb\/exec";/.test(html.split("\n")[4]));
  uji("fungsi Pasang Senyap dieksport", typeof ARC0.pasangSenyap === "function" && typeof ARC0.sokongPasangSenyap === "function" && typeof ARC0.simpanFolder === "function" && typeof ARC0.bacaFolder === "function" && typeof ARC0.namaSandaran === "function" && typeof ARC0.tulisFailKeFolder === "function");
  uji("zip v1.0 tidak berubah (SHA 5da24a10…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.0-Baru.zip")) === SHA_ZIP_V10);
  uji("zip v1.1 tidak berubah (SHA 7c223f42…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.1-Tukar-Tarikh-Sahaja.zip")) === SHA_ZIP_V11);
  uji("zip v1.2 tidak berubah (SHA e6ad2ce8…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.2-Roz-Sahaja.zip")) === SHA_ZIP_V12);
  uji("zip v1.2.1 tidak berubah (SHA 0c0e1bb1…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.2.1-Tahun-Sesi-SMK-Jitra.zip")) === SHA_ZIP_V121);
  uji("zip v1.2.2 tidak berubah (SHA c67b1545…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.2.2-Laporan-Ralat.zip")) === SHA_ZIP_V122);
  uji("zip v4.13 tidak berubah (SHA 38b4f566…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/School-Timetable-Extension-v4.13-URL-Siap.zip")) === SHA_ZIP_V413);

  /* ---------- §1 — UI Folder Relief + mod hasil ---------- */
  const d0 = ctx0.document;
  uji("§1 sokongPasangSenyap() = true bila API ada", ARC0.sokongPasangSenyap() === true);
  uji("§1 radio senyap lalai TERPILIH + tidak dikunci", d0.getElementById("arcModSenyap").checked === true && d0.getElementById("arcModSenyap").disabled === false);
  uji("§1 butang Jana label mod senyap", d0.getElementById("btnJanaRoz").textContent.indexOf("Pasang ke Folder aSc") >= 0, d0.getElementById("btnJanaRoz").textContent);
  uji("§1 nota mod sebut Pasang Senyap", (d0.getElementById("notaModHasil").textContent || "").indexOf("Pasang Senyap") >= 0);
  uji("§1 kad folder ada (Tetapkan Folder Relief + nama folder)", !!d0.getElementById("btnTetapkanFolder") && !!d0.getElementById("namaFolderRelief") && (d0.getElementById("namaFolderRelief").textContent || "").indexOf("Belum ditetapkan") >= 0);
  uji("§1 teks langkah 1-2-3 dipaparkan", /Langkah 1/.test(d0.getElementById("tabRoz").textContent || "") && /Langkah 2/.test(d0.getElementById("tabRoz").textContent || "") && /Langkah 3/.test(d0.getElementById("tabRoz").textContent || ""));
  uji("§1 teks Alatan Admin umum (tiada 'SK SELAMA' dalam tabRoz)", !/SK SELAMA/.test(d0.getElementById("tabRoz").textContent || ""), (d0.getElementById("tabRoz").textContent || "").slice(0, 200));
  uji("§1 templat dilabel 'templat contoh (SK SELAMA)'", (d0.getElementById("btnTemplatSK").textContent || "").indexOf("templat contoh (SK SELAMA)") >= 0);

  /* ---------- §2 — (a) Pasang senyap UI: fail ditulis, bait betul, panel senyap ---------- */
  const ctx = muatDom({ picker: true });
  const { window, document, ARC1, mockDir, pickerCalls } = ctx;
  const mula2 = await janaUI(ctx, "2026-12-01");
  uji("§2 susun: fail .roz diterima, butang Jana aktif", mula2);
  const siap2 = await tunggu(() => /Relief siap!/.test(document.getElementById("statusRoz").textContent || ""));
  uji("§2 klik Jana (mod senyap) -> 'Relief siap!'", siap2, (document.getElementById("statusRoz").textContent || "").slice(0, 160));
  uji("§2 pemilih folder dipanggil tepat 1 kali", pickerCalls.length === 1, "panggilan " + pickerCalls.length);
  uji("§2 pemilih guna mode readwrite + id arc-supl", pickerCalls.length === 1 && pickerCalls[0].mode === "readwrite" && pickerCalls[0].id === "arc-supl", JSON.stringify(pickerCalls[0] || {}));
  uji("§2 label folder jadi 'supl'", (document.getElementById("namaFolderRelief").textContent || "") === "supl", document.getElementById("namaFolderRelief").textContent);
  const splTulis = mockDir.files.get("main.spl");
  uji("§2 main.spl ditulis ke folder", !!splTulis && !!splTulis._data, splTulis ? ("saiz " + (splTulis._data || []).length) : "tiada");
  let roxTulisNama = null, roxTulis = null;
  if (splTulis && splTulis._data) {
    roxTulisNama = ARC1.namaRoxDariSpl(keBait(window, splTulis._data));
    roxTulis = roxTulisNama ? mockDir.files.get(roxTulisNama) : null;
  }
  uji("§2 .rox ditulis dengan nama dari dalam main.spl", !!roxTulisNama && !!roxTulis, String(roxTulisNama));
  if (splTulis && splTulis._data && roxTulisNama) {
    const cap = parseInt(String(roxTulisNama).split("_")[0], 10);
    const jangka = ARC1.janaDariRoz(keBait(window, rozSkBuf), new Date(2026, 11, 1), cap);
    uji("§2 main.spl ditulis SAMA BAIK janaan jangkaan (cap sama)", Buffer.from(jangka.spl).equals(Buffer.from(splTulis._data)), "sha tulis " + sha(splTulis._data).slice(0, 16) + " vs jangka " + sha(jangka.spl).slice(0, 16));
    uji("§2 .rox ditulis SAMA BAIK .roz asal (tahun sama)", Buffer.from(jangka.rox).equals(Buffer.from(roxTulis._data)) && Buffer.from(rozSkBuf).equals(Buffer.from(roxTulis._data)));
    uji("§2 SHA main.spl ditulis = SHA janaan jangkaan", sha(splTulis._data) === sha(jangka.spl));
  } else { uji("§2 main.spl ditulis SAMA BAIK janaan jangkaan (cap sama)", false, "fail tiada"); uji("§2 .rox ditulis SAMA BAIK .roz asal (tahun sama)", false, "fail tiada"); uji("§2 SHA main.spl ditulis = SHA janaan jangkaan", false, "fail tiada"); }
  const statusTeks = document.getElementById("statusRoz").textContent || "";
  uji("§2 panel kejayaan TIADA 'main.spl'", statusTeks.indexOf("main.spl") < 0, statusTeks.slice(0, 120));
  uji("§2 panel kejayaan TIADA '.rox'", statusTeks.indexOf(".rox") < 0, statusTeks.slice(0, 120));
  uji("§2 panel kejayaan ada sekolah + 1/12/2026 + 30/11/2027", /SEKOLAH KEBANGSAAN SELAMA/.test(statusTeks) && /1\/12\/2026/.test(statusTeks) && /30\/11\/2027/.test(statusTeks), statusTeks.slice(0, 200));
  uji("§2 panel bukti KOSONG dalam mod senyap", (document.getElementById("buktiRoz").innerHTML || "") === "");
  uji("§2 butang Muat Turun ZIP disembunyikan dalam mod senyap", document.getElementById("btnMuatRoz").classList.contains("sembunyi"));
  uji("§2 tiada ZIP dimuat turun dalam mod senyap", ctx.zips.length === 0, "zip " + ctx.zips.length);

  /* ---------- §3 — (b) Sandaran: main.spl lama disandar (UI) + kedua-dua fail (terus) ---------- */
  const ctx3 = muatDom({ picker: true });
  const lamaSpl = Buffer.from("MAIN.SPL LAMA — JANGAN ROSAKKAN", "utf8");
  failLama(ctx3.mockDir, "main.spl", lamaSpl);
  const mula3 = await janaUI(ctx3, "2026-12-01");
  uji("§3 susun: fail .roz diterima (folder sudah ada main.spl lama)", mula3);
  const siap3 = await tunggu(() => /Relief siap!/.test(ctx3.document.getElementById("statusRoz").textContent || ""));
  uji("§3 Jana berjaya walaupun folder sudah ada main.spl lama", siap3);
  const sandaranSpl = cariSandaran(ctx3.mockDir, "main.spl");
  uji("§3 fail lama disandar (nama sandaran bercap masa)", !!sandaranSpl, String(sandaranSpl));
  if (sandaranSpl) uji("§3 kandungan sandaran = fail lama tepat", Buffer.from(ctx3.mockDir.files.get(sandaranSpl)._data).equals(lamaSpl));
  else uji("§3 kandungan sandaran = fail lama tepat", false, "tiada sandaran");
  uji("§3 main.spl baharu ditulis (bukan fail lama)", !!ctx3.mockDir.files.get("main.spl") && !Buffer.from(ctx3.mockDir.files.get("main.spl")._data).equals(lamaSpl));
  // terus: kedua-dua fail disandar
  const ctx3b = muatDom({ picker: true });
  const A3 = ctx3b.ARC1, W3 = ctx3b.window;
  const tarikhSandaran = new Date(2026, 11, 7, 10, 30, 0);
  const hasilTetap = A3.janaDariRoz(keBait(W3, rozSkBuf), new Date(2026, 11, 1), 1796574773);
  const lamaRox = Buffer.from("ROX LAMA", "utf8");
  failLama(ctx3b.mockDir, "main.spl", lamaSpl);
  failLama(ctx3b.mockDir, hasilTetap.namaRox, lamaRox);
  const pasang3 = await A3.pasangSenyap(hasilTetap, { handleFolder: ctx3b.mockDir, tarikh: tarikhSandaran });
  uji("§3b pasangSenyap terus: sandaranSpl + sandaranRox dilaporkan", !!pasang3.sandaranSpl && !!pasang3.sandaranRox, JSON.stringify({ s: pasang3.sandaranSpl, r: pasang3.sandaranRox }));
  uji("§3b nama sandaran ikut tarikh diberi", pasang3.sandaranSpl === "main.spl.sandaran-20261207-103000" && pasang3.sandaranRox === hasilTetap.namaRox + ".sandaran-20261207-103000", pasang3.sandaranSpl + " / " + pasang3.sandaranRox);
  uji("§3b kandungan kedua-dua sandaran = fail lama", Buffer.from(ctx3b.mockDir.files.get(pasang3.sandaranSpl)._data).equals(lamaSpl) && Buffer.from(ctx3b.mockDir.files.get(pasang3.sandaranRox)._data).equals(lamaRox));
  uji("§3b fail baharu sama bait hasil janaan", Buffer.from(ctx3b.mockDir.files.get("main.spl")._data).equals(Buffer.from(hasilTetap.spl)) && Buffer.from(ctx3b.mockDir.files.get(hasilTetap.namaRox)._data).equals(Buffer.from(hasilTetap.rox)));
  uji("§3b shaSpl dilaporkan = SHA hasil", pasang3.shaSpl === sha(hasilTetap.spl) && pasang3.saizSpl === hasilTetap.spl.length);

  /* ---------- §4 — (c) Kebenaran ditolak -> jatuh-balik ZIP + sebab ---------- */
  const ctx4 = muatDom({ picker: true, perm: "denied" });
  await ctx4.ARC1.simpanFolder(ctx4.mockDir);
  const mula4 = await janaUI(ctx4, "2026-12-01");
  uji("§4 susun: fail .roz diterima (kebenaran ditolak)", mula4);
  const bukti4 = await tunggu(() => /Mod A/.test(ctx4.document.getElementById("buktiRoz").innerHTML || ""));
  uji("§4 jatuh-balik: panel bukti ZIP muncul", bukti4);
  const status4 = ctx4.document.getElementById("statusRoz").textContent || "";
  uji("§4 jatuh-balik: sebab 'ditolak' diberitahu", /ditolak/i.test(status4), status4.slice(0, 200));
  uji("§4 jatuh-balik: ZIP dimuat turun (1 blob)", ctx4.zips.length === 1, "zip " + ctx4.zips.length);
  if (ctx4.zips.length === 1) {
    const zb = Buffer.from(await ctx4.zips[0].arrayBuffer());
    uji("§4 ZIP sah (mula PK\\x03\\x04, 2 entri)", zb[0] === 0x50 && zb[1] === 0x4b && zb[2] === 0x03 && zb[3] === 0x04, "saiz " + zb.length);
  } else uji("§4 ZIP sah (mula PK\\x03\\x04, 2 entri)", false, "tiada blob");
  uji("§4 jatuh-balik: butang Muat Turun ZIP aktif semula", ctx4.document.getElementById("btnMuatRoz").disabled === false);

  /* ---------- §5 — (d) API tiada -> senyap dikunci + ZIP jalan ---------- */
  const ctx5 = muatDom({ picker: false });
  const d5 = ctx5.document;
  uji("§5 sokongPasangSenyap() = false bila API tiada", ctx5.ARC1.sokongPasangSenyap() === false);
  uji("§5 radio senyap DIKUNCI + radio ZIP terpilih", d5.getElementById("arcModSenyap").disabled === true && d5.getElementById("arcModZip").checked === true);
  uji("§5 nota sebut Chrome/Edge", /Chrome\/Edge/.test(d5.getElementById("notaModHasil").textContent || ""), d5.getElementById("notaModHasil").textContent);
  const mula5 = await janaUI(ctx5, "2026-12-01");
  uji("§5 susun: fail .roz diterima (API tiada)", mula5);
  const bukti5 = await tunggu(() => /Mod A/.test(d5.getElementById("buktiRoz").innerHTML || ""));
  uji("§5 ZIP jalan seperti biasa (panel bukti Mod A)", bukti5);
  uji("§5 butang Muat Turun ZIP aktif", d5.getElementById("btnMuatRoz").disabled === false);
  uji("§5 tiada ralat jsdom", ctx5.ralatJsdom.length === 0, ctx5.ralatJsdom.join(" | ").slice(0, 200));

  /* ---------- §6 — Folder belum ditetapkan: pemilih dibuka semasa Jana, diingati ---------- */
  const ctx6 = muatDom({ picker: true });
  const mula6 = await janaUI(ctx6, "2026-12-01");
  uji("§6 susun: fail .roz diterima (folder belum ditetapkan)", mula6);
  const siap6 = await tunggu(() => /Relief siap!/.test(ctx6.document.getElementById("statusRoz").textContent || ""));
  uji("§6 Jana buka pemilih folder dahulu, kemudian siap", siap6 && ctx6.pickerCalls.length === 1, "panggilan " + ctx6.pickerCalls.length);
  ctx6.document.getElementById("statusRoz").innerHTML = "";
  ctx6.document.getElementById("tarikhMulaRoz").value = "2026-12-07";
  ctx6.document.getElementById("btnJanaRoz").click();
  const siap6b = await tunggu(() => /Relief siap!/.test(ctx6.document.getElementById("statusRoz").textContent || ""));
  uji("§6 Jana kedua: folder diingati (pemilih TIDAK dipanggil lagi)", siap6b && ctx6.pickerCalls.length === 1, "panggilan " + ctx6.pickerCalls.length);
  // pemilih dibatalkan -> jatuh-balik ZIP
  const ctx6b = muatDom({ picker: true, pilihBatal: true });
  const mula6b = await janaUI(ctx6b, "2026-12-01");
  uji("§6b susun: fail .roz diterima (pemilih akan dibatalkan)", mula6b);
  const bukti6b = await tunggu(() => /Mod A/.test(ctx6b.document.getElementById("buktiRoz").innerHTML || ""));
  uji("§6b pemilih dibatalkan -> jatuh-balik ZIP (bukti muncul)", bukti6b);
  uji("§6b ZIP dimuat turun selepas batal", ctx6b.zips.length === 1, "zip " + ctx6b.zips.length);

  /* ---------- §7 — Tulis gagal -> Laporan Ralat (langkah tulis ke folder Relief) ---------- */
  const ctx7 = muatDom({ picker: true, dirRosak: true });
  const A7 = ctx7.ARC1, W7 = ctx7.window;
  const hasil7 = A7.janaDariRoz(keBait(W7, rozSkBuf), new Date(2026, 11, 1), 1796574773);
  const err7 = await tangkapRalatAsync(() => A7.pasangSenyap(hasil7, { handleFolder: ctx7.mockDir }));
  uji("§7 pasangSenyap lempar TULIS_GAGAL bila tulis gagal", !!err7 && err7.arcKod === "TULIS_GAGAL", err7 ? (err7.arcKod + " / " + err7.message.slice(0, 60)) : "tiada ralat");
  const lap7 = A7.binaLaporanRalat({ namaFail: "SK_SELAMA_2026.roz", rozBait: keBait(W7, rozSkBuf), langkah: "tulis ke folder Relief", fungsi: "arcPasangSenyap", ralat: err7, dataSepara: A7.huraiRoz(keBait(W7, rozSkBuf)) });
  uji("§7 laporan ada langkah 'tulis ke folder Relief'", lap7.includes("Langkah: tulis ke folder Relief"));
  uji("§7 laporan ada petunjuk Folder Relief + ZIP", /Penulisan ke Folder Relief gagal/.test(lap7) && /Muat Turun ZIP/.test(lap7), lap7.split("\n").filter((l) => l.indexOf("Folder Relief") >= 0).join(" | ").slice(0, 200));
  // UI: tulis gagal tunjuk <details> laporan, tiada ZIP
  const ctx7b = muatDom({ picker: true, dirRosak: true });
  await ctx7b.ARC1.simpanFolder(ctx7b.mockDir);
  const mula7b = await janaUI(ctx7b, "2026-12-01");
  uji("§7b susun: fail .roz diterima (folder rosak)", mula7b);
  const det7b = await tunggu(() => ctx7b.document.querySelector("#buktiRoz details.laporan-ralat") !== null);
  uji("§7b UI: 'Pasang Senyap GAGAL' + Laporan Ralat muncul", det7b && /Pasang Senyap GAGAL/.test(ctx7b.document.getElementById("buktiRoz").textContent || ""));
  uji("§7b UI: tiada ZIP bila tulis gagal", ctx7b.zips.length === 0, "zip " + ctx7b.zips.length);
  uji("§7b UI: fail lama selamat (tiada main.spl baharu ditulis)", !ctx7b.mockDir.files.has("main.spl"));

  /* ---------- §8 — Nama sandaran ---------- */
  uji("§8 namaSandaran main.spl ikut format", ARC0.namaSandaran("main.spl", new Date(2026, 11, 7, 9, 5, 3)) === "main.spl.sandaran-20261207-090503", ARC0.namaSandaran("main.spl", new Date(2026, 11, 7, 9, 5, 3)));
  uji("§8 namaSandaran .rox ikut format", ARC0.namaSandaran("1796574773_SK SELAMA 2026.rox", new Date(2026, 11, 7, 9, 5, 3)) === "1796574773_SK SELAMA 2026.rox.sandaran-20261207-090503");

  /* ---------- §9 — Mod ZIP masih tunjuk bukti (e, bahagian ZIP) ---------- */
  const ctx9 = muatDom({ picker: true });
  ctx9.document.getElementById("arcModZip").click();
  const mula9 = await janaUI(ctx9, "2026-12-01");
  uji("§9 susun: fail .roz diterima (mod ZIP dipilih)", mula9);
  const bukti9 = await tunggu(() => /Mod A/.test(ctx9.document.getElementById("buktiRoz").innerHTML || ""));
  uji("§9 mod ZIP: panel bukti teknikal muncul (ada 'main.spl')", bukti9 && (ctx9.document.getElementById("buktiRoz").textContent || "").indexOf("main.spl") >= 0);
  uji("§9 mod ZIP: butang Muat Turun ZIP aktif", ctx9.document.getElementById("btnMuatRoz").disabled === false);
  ctx9.document.getElementById("btnMuatRoz").click();
  await tidur(50);
  uji("§9 mod ZIP: klik Muat Turun -> ZIP dimuat turun", ctx9.zips.length === 1, "zip " + ctx9.zips.length);

  /* ---------- §10 — Regresi spot-check ---------- */
  const j1 = ARC0.janaDariRoz(keBait(ctx0.window, rozSkBuf), new Date(2026, 11, 1), 1796574773);
  uji("§10 regresi: SK SELAMA 1/12/2026 SAMA BAIK ff42", j1.mod === "A" && sha(j1.spl) === SHA_SPL_SELLER, sha(j1.spl).slice(0, 16));
  const dataJitra = ARC0.huraiRoz(keBait(ctx0.window, rozJitraBuf));
  uji("§10 regresi: Jitra hurai 81/42/34/35", dataJitra.guru.length === 81 && dataJitra.subjek.length === 42 && dataJitra.kelas.length === 34 && dataJitra.bilik.length === 35, [dataJitra.guru.length, dataJitra.subjek.length, dataJitra.kelas.length, dataJitra.bilik.length].join("/"));
  const dataJun = ARC0.huraiRoz(keBait(ctx0.window, rozJunBuf));
  const errJun = tangkapRalat(() => ARC0.semakAdaGuru(dataJun));
  uji("§10 regresi: Jun masih disekat (TIADA_GURU)", !!errJun && errJun.arcKod === "TIADA_GURU");
  const errJunJana = tangkapRalat(() => ARC0.janaDariRoz(keBait(ctx0.window, rozJunBuf), new Date(2026, 11, 7)));
  uji("§10 regresi: janaDariRoz Jun lempar TIADA_GURU", !!errJunJana && errJunJana.arcKod === "TIADA_GURU");
  uji("§10 regresi: tiada ralat jsdom (DOM utama)", ctx0.ralatJsdom.length === 0, ctx0.ralatJsdom.join(" | ").slice(0, 200));

  /* ---------- §11 — KOMERSIAL (v2.0): Portal lama DIBUANG, diganti dua wajah ----------
     (GANTIAN: §11 v1.3 "Portal tidak diubah" tidak masuk akal dalam v2.0 —
     Portal dibuang sepenuhnya. Liputan diganti dengan: (1) semua ID Portal
     lama tiada sebagai id="..." — semak dengan id berlabuh kerana nama
     baharu berawalan sama wujud, cth pinAdmin2/btnJanaAdmin2; (2) dua wajah
     wujud dengan wajah pembeli lalai; (3) Alatan Admin tabRoz/tabTerus kekal
     di dalam wajah admin.) */
  const ID_PORTAL_LAMA = ["tabBtnPortal", "tabPortal", "kodSekolah", "namaPendekGuru", "failRozPortal", "btnHantar", "senaraiSaya", "cariKod", "pinAdmin", "adminLogin", "adminPanel", "senaraiAdmin", "btnJanaAdmin", "tarikhMulaAdmin", "janaBox", "janaInfo", "janaTemplatInfo"];
  const idPortalAda = ID_PORTAL_LAMA.filter((id) => new RegExp('id="' + id + '"').test(html));
  uji("§11 Komersial: Portal lama DIBUANG (tiada ID portal lama sebagai id)", idPortalAda.length === 0, "masih ada: " + idPortalAda.join(", "));
  uji("§11 Komersial: dua wajah wujud — pembeli lalai kelihatan, admin sembunyi + pautan Master Admin",
    !!ctx0.document.getElementById("wajahPembeli") && !ctx0.document.getElementById("wajahPembeli").classList.contains("sembunyi")
    && !!ctx0.document.getElementById("wajahAdmin") && ctx0.document.getElementById("wajahAdmin").classList.contains("sembunyi")
    && !!ctx0.document.getElementById("linkAdmin"));
  uji("§11 Komersial: Alatan Admin kekal dalam admin (tabRoz/tabTerus + tabBtnRoz2/tabBtnTerus2 + templat contoh SK SELAMA)",
    !!ctx0.document.getElementById("tabRoz") && !!ctx0.document.getElementById("tabTerus")
    && !!ctx0.document.getElementById("tabBtnRoz2") && !!ctx0.document.getElementById("tabBtnTerus2")
    && (ctx0.document.getElementById("btnTemplatSK").textContent || "").indexOf("templat contoh (SK SELAMA)") >= 0);

  console.log("\n== RINGKASAN v2.0 (arc6): " + LULUS + " lulus, " + GAGAL + " gagal ==");
  if (GAGAL > 0) { console.log("GAGAL:\n- " + gagalButir.join("\n- ")); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error("RANAP:", e && e.stack || e); process.exit(2); });
