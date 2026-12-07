/* Ujian Penukar Relief aSc v2.1 — Komersial (jsdom) [SALINAN -v21 dari ujian-arc7.cjs v2.0: DIR dihalakan ke kod v2.1; jangkaan versi/cache dikemas kini ke v2.1 / arc-relief-v2-1; Code.gs KEKAL v2.0 (sama bait) — semakan Code.gs tidak diubah]
   JANGAN uji dengan URL live sebenar — Mod Demo sahaja (WEB_APP_URL
   dikosongkan semasa muat), mock showDirectoryPicker + folder dalam
   memori + clipboard + createObjectURL.
   Jalankan DUA KALI: node _test/ujian-arc7.cjs
   Keluar kod 0 = semua lulus; bukan 0 = ada gagal.
   Regresi penuh kekal dalam ujian-arc3/arc4/arc5/arc6 (salinan -v20
   dihalakan ke kod v2.0) — arc7 hanya buat spot-check regresi (§10). */
const fs = require("fs");
const crypto = require("crypto");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/dt-test-node/node_modules/jsdom");

const DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v2.1";
const htmlAsal = fs.readFileSync(DIR + "/index.html", "utf8");
// Mod Demo: kosongkan WEB_APP_URL supaya arcPanggilBackend guna arcDemoBackend.
const html = htmlAsal.replace(/const WEB_APP_URL = "https:\/\/[^"]*"/, 'const WEB_APP_URL = ""');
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
const SHA_ZIP_V13 = "5e1183af986806b556d97f4b44c745d447ec2fce4e82c8ea3079656ff5d638bd";
const SHA_ZIP_V413 = "38b4f566c3344d95b88a9ad83ac004bb41fa6e005abf517290ea0ed7737c86a3";

const sha = (b) => crypto.createHash("sha256").update(Buffer.from(b)).digest("hex");
// Slip olok-olok: PNG mini (bait kepala PNG + isi rawak kecil).
const slipPngBuf = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("SLIP-BAYARAN-OLOK-OLOK")]);
const slipPdfBuf = Buffer.from("%PDF-1.4 SLIP BAYARAN OLOK-OLOK");
const slipB64Png = slipPngBuf.toString("base64");
const slipB64Pdf = slipPdfBuf.toString("base64");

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

/* ---------- muat DOM (Mod Demo) ---------- */
function muatDom(pilihan) {
  pilihan = pilihan || {};
  const mockDir = new MockDirHandle("supl");
  const pickerCalls = [];
  const zips = [];
  const vc = new VirtualConsole();
  const ralatJsdom = [];
  // NOTA harness: jsdom tidak laksana window.scrollTo() — ia dilapor sebagai
  // jsdomError walaupun app sudah bungkusnya dalam try/catch. Pelayar sebenar
  // ada scrollTo, jadi mesej itu sahaja ditapis (bukan ralat app).
  vc.on("jsdomError", (e) => { const m = String((e && e.message) || e); if (m.indexOf("Window's scrollTo()") < 0) ralatJsdom.push(m); });
  const dom = new JSDOM(html, {
    url: "https://example.com/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.showDirectoryPicker = async (o) => { pickerCalls.push(o || {}); return mockDir; };
      window.navigator.clipboard = { writeText: async () => true };
    }
  });
  const window = dom.window;
  const document = window.document;
  window.URL.createObjectURL = (blob) => { zips.push(blob); return "blob:mock"; };
  window.URL.revokeObjectURL = () => {};
  // Muat turun ZIP guna <a download> — elak jsdom cuba navigasi ke blob:.
  // Pautan biasa (cth #linkAdmin "Master Admin") MESTI kekal boleh diklik.
  const klikAsal = window.HTMLAnchorElement.prototype.click;
  window.HTMLAnchorElement.prototype.click = function () {
    if (this.hasAttribute("download")) return;
    return klikAsal.call(this);
  };
  return { dom, window, document, ARC1: window.ARC1, mockDir, pickerCalls, zips, ralatJsdom };
}
function keBait(window, buf) { return new window.Uint8Array(buf); }
function failKeInput(window, inputEl, buf, nama, jenis) {
  const f = new window.File([new window.Uint8Array(buf)], nama, jenis ? { type: jenis } : {});
  Object.defineProperty(inputEl, "files", { value: [f], configurable: true });
  inputEl.dispatchEvent(new window.Event("change"));
}
async function panggil(ARC1, tindakan, data) { return ARC1.panggilBackend(tindakan, data || {}); }

(async () => {
  console.log("== Ujian Penukar Relief aSc v2.1 (Komersial) [arc7-v21] ==");

  /* ---------- §0 — Muat + versi + pakej lama tidak berubah ---------- */
  const ctx0 = muatDom();
  const ARC0 = ctx0.ARC1, d0 = ctx0.document;
  uji("§0 ARC1 wujud + tiada ralat jsdom semasa muat", !!ARC0 && ctx0.ralatJsdom.length === 0, ctx0.ralatJsdom.join(" | ").slice(0, 200));
  uji("§0 versi app v2.1 + cache arc-relief-v2-1", ARC0.versiApp === "2.1" && ARC0.cacheApp === "arc-relief-v2-1", ARC0.versiApp + " / " + ARC0.cacheApp);
  uji("§0 ARC_BAYARAN kosong (menunggu butiran Naim)", !!ARC0.bayaran && ARC0.bayaran.harga === "" && ARC0.bayaran.bank === "" && ARC0.bayaran.noAkaun === "" && ARC0.bayaran.namaAkaun === "", JSON.stringify(ARC0.bayaran));
  uji("§0 tajuk halaman v2.1 Komersial", (d0.title || "").indexOf("v2.1") >= 0, d0.title);
  uji("§0 sw.js cache arc-relief-v2-1", fs.readFileSync(DIR + "/sw.js", "utf8").includes("arc-relief-v2-1"));
  uji("§0 Code.gs v2.0 ada tab 'admin key' + getSlip + had slip 5MB", (() => { const gs = fs.readFileSync(DIR + "/Code.gs", "utf8"); return gs.includes("admin key") && gs.includes("getSlip") && gs.includes("HAD_SLIP_BAIT") && gs.includes("Slip-Bayaran") && gs.includes("versi: 'v2.0'"); })());
  const ZIP_DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/";
  uji("§0 zip lama tidak berubah (v1.0/v1.1/v1.2/v1.2.1/v1.2.2/v1.3/v4.13)",
    sha(fs.readFileSync(ZIP_DIR + "Penukar-Relief-aSc-v1.0-Baru.zip")) === SHA_ZIP_V10
    && sha(fs.readFileSync(ZIP_DIR + "Penukar-Relief-aSc-v1.1-Tukar-Tarikh-Sahaja.zip")) === SHA_ZIP_V11
    && sha(fs.readFileSync(ZIP_DIR + "Penukar-Relief-aSc-v1.2-Roz-Sahaja.zip")) === SHA_ZIP_V12
    && sha(fs.readFileSync(ZIP_DIR + "Penukar-Relief-aSc-v1.2.1-Tahun-Sesi-SMK-Jitra.zip")) === SHA_ZIP_V121
    && sha(fs.readFileSync(ZIP_DIR + "Penukar-Relief-aSc-v1.2.2-Laporan-Ralat.zip")) === SHA_ZIP_V122
    && sha(fs.readFileSync(ZIP_DIR + "Penukar-Relief-aSc-v1.3-Pasang-Senyap.zip")) === SHA_ZIP_V13
    && sha(fs.readFileSync(ZIP_DIR + "School-Timetable-Extension-v4.13-URL-Siap.zip")) === SHA_ZIP_V413);

  /* ---------- §1 — PIN demo (tiruan tab "admin key") ---------- */
  const ctx1 = muatDom();
  const A1 = ctx1.ARC1;
  uji("§1 demoPinBaca lalai 202020", A1.demoPinBaca() === "202020", A1.demoPinBaca());
  const salah1 = await panggil(A1, "listAll", { pin: "111111" });
  uji("§1 listAll PIN salah ditolak", salah1.ok === false, JSON.stringify(salah1));
  const betul1 = await panggil(A1, "listAll", { pin: "202020" });
  uji("§1 listAll PIN 202020 lulus (0 rekod)", betul1.ok === true && Array.isArray(betul1.senarai) && betul1.senarai.length === 0, JSON.stringify(betul1).slice(0, 120));
  const tukar1 = await panggil(A1, "tukarPin", { pin: "202020", pinBaru: "135791" });
  uji("§1 tukarPin 202020 -> 135791 lulus", tukar1.ok === true && A1.demoPinBaca() === "135791", JSON.stringify(tukar1));
  const lamaTolak = await panggil(A1, "listAll", { pin: "202020" });
  uji("§1 PIN lama 202020 ditolak selepas tukar", lamaTolak.ok === false);
  const baruOk = await panggil(A1, "listAll", { pin: "135791" });
  uji("§1 PIN baharu 135791 berkuat kuasa", baruOk.ok === true);
  const tukarSalah = await panggil(A1, "tukarPin", { pin: "202020", pinBaru: "246802" });
  uji("§1 tukarPin dengan PIN lama salah ditolak", tukarSalah.ok === false && A1.demoPinBaca() === "135791");

  /* ---------- §2 — submit: slip wajib + sahkan mime + had saiz ---------- */
  const ctx2 = muatDom();
  const A2 = ctx2.ARC1;
  const rozB64 = A2.baitKeB64(keBait(ctx2.window, rozSkBuf));
  const tanpaSlip = await panggil(A2, "submit", { kod: "KBA1008", namaPendek: "SK SELAMA", namaFail: "SK_SELAMA_2026.roz", rozB64: rozB64 });
  uji("§2 submit tanpa slip DITOLAK", tanpaSlip.ok === false && /Slip/.test(tanpaSlip.ralat || ""), JSON.stringify(tanpaSlip));
  const mimeSalah = await panggil(A2, "submit", { kod: "KBA1008", namaPendek: "SK SELAMA", namaFail: "SK_SELAMA_2026.roz", rozB64: rozB64, slipB64: Buffer.from("hello").toString("base64"), slipNama: "slip.txt", slipMime: "text/plain" });
  uji("§2 submit slip mime salah (text/plain) DITOLAK", mimeSalah.ok === false, JSON.stringify(mimeSalah));
  const slipBesar = Buffer.alloc(5 * 1024 * 1024 + 1).toString("base64");
  const saizLebih = await panggil(A2, "submit", { kod: "KBA1008", namaPendek: "SK SELAMA", namaFail: "SK_SELAMA_2026.roz", rozB64: rozB64, slipB64: slipBesar, slipNama: "slip.png", slipMime: "image/png" });
  uji("§2 submit slip >5MB DITOLAK", saizLebih.ok === false && /5 MB/.test(saizLebih.ralat || ""), (saizLebih.ralat || "").slice(0, 80));
  const ok2 = await panggil(A2, "submit", { kod: "KBA1008", namaPendek: "SK SELAMA", namaFail: "SK_SELAMA_2026.roz", rozB64: rozB64, slipB64: slipB64Png, slipNama: "slip-bayaran.png", slipMime: "image/png" });
  uji("§2 submit dengan slip PNG DITERIMA", ok2.ok === true && !!ok2.id, JSON.stringify(ok2));
  const ok2b = await panggil(A2, "submit", { kod: "KEA5023", namaPendek: "SMK SUNGAI KOB", namaFail: "SMK_KOB.roz", rozB64: rozB64, slipB64: slipB64Pdf, slipNama: "slip.pdf", slipMime: "application/pdf" });
  uji("§2 submit dengan slip PDF DITERIMA", ok2b.ok === true && !!ok2b.id, JSON.stringify(ok2b));

  /* ---------- §3 — listAll + getSlip ---------- */
  const sen3 = await panggil(A2, "listAll", { pin: "202020" });
  uji("§3 listAll 2 rekod + slipNama + adaSlip + status Baru", sen3.ok === true && sen3.senarai.length === 2 && sen3.senarai.every((r) => r.status === "Baru" && r.adaSlip === true && !!r.slipNama), JSON.stringify(senaraiRingkas(sen3)));
  function senaraiRingkas(j) { return (j.senarai || []).map((r) => r.kod + "/" + r.slipNama + "/" + r.adaSlip + "/" + r.status).join(" | "); }
  const idPertama = sen3.senarai[0].id;
  const slipSalah = await panggil(A2, "getSlip", { pin: "111111", id: idPertama });
  uji("§3 getSlip PIN salah ditolak", slipSalah.ok === false, JSON.stringify(slipSalah));
  const slipOk = await panggil(A2, "getSlip", { pin: "202020", id: idPertama });
  uji("§3 getSlip PIN betul pulang slipB64 + nama + mime", slipOk.ok === true && slipOk.slipB64 === slipB64Png && slipOk.slipNama === "slip-bayaran.png" && slipOk.slipMime === "image/png", JSON.stringify(slipOk).slice(0, 120));
  const slipTiada = await panggil(A2, "getSlip", { pin: "202020", id: "ARC-TIADA" });
  uji("§3 getSlip id tiada ditolak", slipTiada.ok === false);

  /* ---------- §4 — Admin Jana (DOM): login -> jadual -> Lihat Slip -> Jana -> Siap ---------- */
  const ctx4 = muatDom();
  const A4 = ctx4.ARC1, d4 = ctx4.document;
  await panggil(A4, "submit", { kod: "KBA1008", namaPendek: "SK SELAMA", namaFail: "SK_SELAMA_2026.roz", rozB64: A4.baitKeB64(keBait(ctx4.window, rozSkBuf)), slipB64: slipB64Png, slipNama: "slip-bayaran.png", slipMime: "image/png" });
  d4.getElementById("linkAdmin").click();
  await tidur(50);
  uji("§4 klik Master Admin -> wajah admin kelihatan, pembeli sembunyi", !d4.getElementById("wajahAdmin").classList.contains("sembunyi") && d4.getElementById("wajahPembeli").classList.contains("sembunyi"));
  d4.getElementById("pinAdmin2").value = "111111";
  d4.getElementById("btnLoginAdmin2").click();
  const loginGagal = await tunggu(() => /PIN salah/.test(d4.getElementById("statusAdmin2").textContent || ""));
  uji("§4 login admin PIN salah ditolak", loginGagal, (d4.getElementById("statusAdmin2").textContent || "").slice(0, 80));
  d4.getElementById("pinAdmin2").value = "202020";
  d4.getElementById("btnLoginAdmin2").click();
  const loginOk = await tunggu(() => !d4.getElementById("adminDash").classList.contains("sembunyi"));
  uji("§4 login admin PIN betul -> dashboard kelihatan", loginOk);
  const barisAda = await tunggu(() => (d4.getElementById("badanJadual").textContent || "").indexOf("KBA1008") >= 0);
  uji("§4 jadual pembelian ada baris KBA1008 + status Baru", barisAda && /Baru/.test(d4.getElementById("badanJadual").textContent || ""), (d4.getElementById("badanJadual").textContent || "").slice(0, 160));
  uji("§4 jadual ada butang Lihat Slip + Jana + Padam", !!d4.querySelector('#badanJadual [data-slip]') && Array.from(d4.querySelectorAll("#badanJadual button")).some((b) => b.textContent === "Jana") && Array.from(d4.querySelectorAll("#badanJadual button")).some((b) => b.textContent === "Padam"));
  const infoSistemOk = await tunggu(() => /v2\.1/.test(d4.getElementById("infoSistem").textContent || ""));
  uji("§4 seksyen Laporan & Sistem ada (infoSistem + laporanTerakhir)", !!d4.getElementById("infoSistem") && !!d4.getElementById("laporanTerakhir") && infoSistemOk);
  d4.querySelector('#badanJadual [data-slip]').click();
  const slipNampak = await tunggu(() => !d4.getElementById("kotakSlip").classList.contains("sembunyi") && !!d4.querySelector("#slipPratonton img"));
  uji("§4 Lihat Slip -> pratonton imej slip muncul", slipNampak, (d4.getElementById("slipPratonton").innerHTML || "").slice(0, 120));
  d4.getElementById("btnTutupSlip").click();
  uji("§4 Tutup Slip sorokkan kotak slip", d4.getElementById("kotakSlip").classList.contains("sembunyi"));
  const btnJanaBaris = Array.from(d4.querySelectorAll("#badanJadual button")).find((b) => b.textContent === "Jana");
  btnJanaBaris.click();
  const janaBoxNampak = await tunggu(() => !d4.getElementById("janaBox2").classList.contains("sembunyi") && /sudah dihurai/.test(d4.getElementById("janaTemplatInfo2").textContent || ""));
  uji("§4 klik Jana -> kotak Jana + .roz dihurai (18 guru)", janaBoxNampak, (d4.getElementById("janaTemplatInfo2").textContent || "").slice(0, 160));
  d4.getElementById("btnJanaAdmin2").click();
  const siap4 = await tunggu(() => /Siap/.test(d4.getElementById("statusJanaAdmin2").textContent || ""));
  uji("§4 klik Jana & Simpan Hasil -> Siap", siap4, (d4.getElementById("statusJanaAdmin2").textContent || "").slice(0, 160));
  const sen4 = await panggil(A4, "listAll", { pin: "202020" });
  uji("§4 rekod kini status Siap (backend)", sen4.ok === true && sen4.senarai.length === 1 && sen4.senarai[0].status === "Siap", JSON.stringify(senar4Ringkas(sen4)));
  function senar4Ringkas(j) { return (j.senarai || []).map((r) => r.kod + "/" + r.status).join(" | "); }

  /* ---------- §5 — Pembeli ambil hasil (DOM sama): Semak Status -> ZIP + Pasang ke aSc ---------- */
  d4.getElementById("btnKembaliPembeli").click();
  await tidur(50);
  uji("§5 kembali ke pembeli -> wajah pembeli kelihatan", !d4.getElementById("wajahPembeli").classList.contains("sembunyi"));
  d4.getElementById("kodAmbil").value = "KBA9999";
  d4.getElementById("btnCariAmbil").click();
  const tiadaKod = await tunggu(() => /Tiada rekod/.test(d4.getElementById("statusAmbil").textContent || ""));
  uji("§5 kod salah -> Tiada rekod", tiadaKod, (d4.getElementById("statusAmbil").textContent || "").slice(0, 80));
  d4.getElementById("kodAmbil").value = "KBA1008";
  d4.getElementById("btnCariAmbil").click();
  const siapNampak = await tunggu(() => /Siap/.test(d4.getElementById("senaraiAmbil").textContent || ""));
  uji("§5 kod betul -> rekod Siap tersenarai", siapNampak, (d4.getElementById("senaraiAmbil").textContent || "").slice(0, 160));
  const btnPasang = Array.from(d4.querySelectorAll("#senaraiAmbil button")).find((b) => b.textContent === "Pasang ke aSc");
  const btnMuat = Array.from(d4.querySelectorAll("#senaraiAmbil button")).find((b) => b.textContent === "Muat Turun Fail");
  uji("§5 rekod Siap ada butang Pasang ke aSc + Muat Turun Fail", !!btnPasang && !!btnMuat);
  btnMuat.click();
  await tidur(100);
  uji("§5 Muat Turun Fail -> ZIP dimuat turun", ctx4.zips.length === 1, "zip " + ctx4.zips.length);
  btnPasang.click();
  const pasangOk = await tunggu(() => /Siap! Fail relief sudah dipasang/.test(d4.getElementById("senaraiAmbil").textContent || ""));
  uji("§5 Pasang ke aSc -> mesej siap (tiada nama fail)", pasangOk, (d4.getElementById("senaraiAmbil").textContent || "").slice(0, 200));
  uji("§5 Pasang ke aSc -> main.spl ditulis ke folder olok-olok", !!ctx4.mockDir.files.get("main.spl") && !!ctx4.mockDir.files.get("main.spl")._data, "fail: " + Array.from(ctx4.mockDir.files.keys()).join(", "));
  uji("§5 Pasang ke aSc -> .rox ditulis (nama dari main.spl)", Array.from(ctx4.mockDir.files.keys()).some((k) => /\.rox$/.test(k)), "fail: " + Array.from(ctx4.mockDir.files.keys()).join(", "));
  uji("§5 pemilih folder dipanggil tepat 1 kali (pasang senyap)", ctx4.pickerCalls.length === 1, "panggilan " + ctx4.pickerCalls.length);

  /* ---------- §6 — Wajah pembeli minimalis ---------- */
  const teksPembeli = d4.getElementById("wajahPembeli").textContent || "";
  uji("§6 wajah pembeli TIADA 'main.spl'", teksPembeli.indexOf("main.spl") < 0);
  uji("§6 wajah pembeli TIADA '.rox'", teksPembeli.indexOf(".rox") < 0);
  uji("§6 wajah pembeli TIADA 'Mod A'", teksPembeli.indexOf("Mod A") < 0);
  uji("§6 wajah pembeli TIADA 'ff42'", teksPembeli.indexOf("ff42") < 0);
  uji("§6 wajah pembeli ada 3 langkah (fail .roz + kod + slip)", /1 — Fail/.test(teksPembeli) && /2 — Kod sekolah/.test(teksPembeli) && /3 — Slip/.test(teksPembeli));
  uji("§6 maklumat bayaran: 'Hubungi admin' bila ARC_BAYARAN kosong", /Hubungi admin untuk maklumat bayaran/.test(d4.getElementById("infoBayaran").textContent || ""));
  uji("§6 wajah pembeli ada pautan Master Admin", !!d4.getElementById("linkAdmin"));

  /* ---------- §7 — Wajah admin (hacker) ---------- */
  const teksAdmin = d4.getElementById("wajahAdmin").textContent || "";
  uji("§7 wajah admin ada jadual pembelian (thead Tarikh/Kod/Sekolah/Status/Slip)", /Tarikh/.test(teksAdmin) && /Slip/.test(teksAdmin) && !!d4.getElementById("badanJadual"));
  uji("§7 wajah admin ada seksyen Laporan & Sistem", /LAPORAN & SISTEM/.test(teksAdmin) && !!d4.getElementById("infoSistem") && !!d4.getElementById("laporanTerakhir"));
  uji("§7 wajah admin ada Alatan Admin (Jana Tempatan + Tampal Tarikh)", /ALATAN ADMIN/.test(teksAdmin) && !!d4.getElementById("tabBtnRoz2") && !!d4.getElementById("tabBtnTerus2"));
  uji("§7 wajah admin gaya hacker (id wajahAdmin + kelas jadual-admin)", !!d4.querySelector("#wajahAdmin .jadual-admin") && !!d4.querySelector("#wajahAdmin .log"));
  uji("§7 Portal lama tiada (tiada tabBtnPortal / tabPortal dalam HTML)", !html.includes("tabBtnPortal") && !html.includes("tabPortal"));

  /* ---------- §8 — Pembeli hantar melalui DOM (fail + kod + slip) ---------- */
  const ctx8 = muatDom();
  const A8 = ctx8.ARC1, d8 = ctx8.document;
  failKeInput(ctx8.window, d8.getElementById("failRozBeli"), rozSkBuf, "SK_SELAMA_2026.roz", "application/octet-stream");
  const terima8 = await tunggu(() => /fail diterima/.test(d8.getElementById("infoSekolahBeli").textContent || ""));
  uji("§8 pilih .roz -> sekolah diterima", terima8, (d8.getElementById("infoSekolahBeli").textContent || "").slice(0, 120));
  d8.getElementById("kodBeli").value = "KBA1008";
  failKeInput(ctx8.window, d8.getElementById("failSlipBeli"), slipPngBuf, "slip-bayaran.png", "image/png");
  await tidur(100);
  d8.getElementById("btnHantarBeli").click();
  const hantar8 = await tunggu(() => /Dihantar!/.test(d8.getElementById("statusBeli").textContent || ""));
  uji("§8 Hantar (roz + kod + slip) -> Dihantar + nombor rujukan", hantar8, (d8.getElementById("statusBeli").textContent || "").slice(0, 160));
  const sen8 = await panggil(A8, "listAll", { pin: "202020" });
  uji("§8 admin nampak 1 permohonan Baru dengan slip", sen8.ok === true && sen8.senarai.length === 1 && sen8.senarai[0].status === "Baru" && sen8.senarai[0].adaSlip === true && sen8.senarai[0].slipNama === "slip-bayaran.png", JSON.stringify(sen8.senarai.map((r) => r.kod + "/" + r.slipNama + "/" + r.adaSlip).join(" | ")));
  uji("§8 kodAmbil diisi automatik dengan kod dihantar", d8.getElementById("kodAmbil").value === "KBA1008", d8.getElementById("kodAmbil").value);

  /* ---------- §9 — Pembeli hantar .roz Jun (0 guru) DITOLAK ---------- */
  const ctx9 = muatDom();
  const A9 = ctx9.ARC1, d9 = ctx9.document;
  failKeInput(ctx9.window, d9.getElementById("failRozBeli"), rozJunBuf, "SK_SELAMA_JUN.roz", "application/octet-stream");
  const junTolak = await tunggu(() => /tiada guru/.test(d9.getElementById("statusBeli").textContent || ""));
  uji("§9 hantar .roz Jun -> DITOLAK 'tiada guru'", junTolak, (d9.getElementById("statusBeli").textContent || "").slice(0, 160));
  d9.getElementById("kodBeli").value = "KBA1008";
  failKeInput(ctx9.window, d9.getElementById("failSlipBeli"), slipPngBuf, "slip.png", "image/png");
  await tidur(100);
  d9.getElementById("btnHantarBeli").click();
  await tidur(100);
  const junTiadaRekod = await panggil(A9, "listSaya", { kod: "KBA1008" });
  uji("§9 tiada permohonan Jun dicipta", junTiadaRekod.ok === true && junTiadaRekod.senarai.length === 0, JSON.stringify(junTiadaRekod));

  /* ---------- §10 — Regresi spot-check ---------- */
  const j1 = ARC0.janaDariRoz(keBait(ctx0.window, rozSkBuf), new Date(2026, 11, 1), 1796574773);
  uji("§10 regresi: SK SELAMA 1/12/2026 SAMA BAIK ff42", j1.mod === "A" && sha(j1.spl) === SHA_SPL_SELLER, sha(j1.spl).slice(0, 16));
  const dataJitra = ARC0.huraiRoz(keBait(ctx0.window, rozJitraBuf));
  uji("§10 regresi: Jitra hurai 81/42/34/35", dataJitra.guru.length === 81 && dataJitra.subjek.length === 42 && dataJitra.kelas.length === 34 && dataJitra.bilik.length === 35, [dataJitra.guru.length, dataJitra.subjek.length, dataJitra.kelas.length, dataJitra.bilik.length].join("/"));
  const dataJun = ARC0.huraiRoz(keBait(ctx0.window, rozJunBuf));
  const errJun = tangkapRalat(() => ARC0.semakAdaGuru(dataJun));
  uji("§10 regresi: Jun masih disekat (TIADA_GURU)", !!errJun && errJun.arcKod === "TIADA_GURU");
  uji("§10 regresi: tiada ralat jsdom (DOM utama + DOM admin)", ctx0.ralatJsdom.length === 0 && ctx4.ralatJsdom.length === 0 && ctx8.ralatJsdom.length === 0, (ctx0.ralatJsdom.join(" | ") + ctx4.ralatJsdom.join(" | ") + ctx8.ralatJsdom.join(" | ")).slice(0, 200));

  console.log("\n== RINGKASAN v2.1 (arc7-v21): " + LULUS + " lulus, " + GAGAL + " gagal ==");
  if (GAGAL > 0) { console.log("GAGAL:\n- " + gagalButir.join("\n- ")); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error("RANAP:", e && e.stack || e); process.exit(2); });
