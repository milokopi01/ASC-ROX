/* Ujian Penukar Relief aSc v2.0 — Komersial (SALINAN -v20 dari ujian-arc3-v13.cjs):
   DIR dihalakan ke kod v2.0; jangkaan versi v2.0/cache arc-relief-v2-0;
   Code.gs v2.0 disemak kandungannya (tulis semula penuh — BUKAN banding
   baris dengan v1.1); mock backend ikut backend v2.0 (slip wajib, getSlip,
   tukarPin benar-benar tukar PIN); DOM Portal lama (§13–§15) ditulis semula
   ke aliran komersial (wajah pembeli + wajah admin). Asal: ujian-arc3.cjs
   v1.2 (jsdom, tulis dari 0).
   JANGAN uji dengan URL live sebenar — mock sahaja.
   Jalankan DUA KALI: node _test/ujian-arc3-v20.cjs
   Keluar kod 0 = semua lulus; bukan 0 = ada gagal.
   NOTA 0-GURU (keputusan aSc 7/12/2026): main.spl Jun v4.11 DITOLAK aSc
   ("Your substitution data were damaged...") — jadi ALIRAN menyekat fail
   0 guru sepenuhnya (§8, §13, §14). Ujian unit pembina Jun sama bait
   v4.11 (§7) DIKEKALKAN sebagai bukti ketepatan PEMBINA sahaja — ia
   BUKAN lesen untuk menyerahkan fail itu. */
const fs = require("fs");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/dt-test-node/node_modules/jsdom");

const DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v2.0";
// v2.0: DIR11 (rujukan v1.1) DIBUANG — Code.gs v2.0 tulis semula penuh, tidak lagi dibanding baris dengan v1.1.
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const rozBuf = fs.readFileSync("/home/hatch/workspace/user/files/SK_SELAMA_2026.roz");
const rozJunBuf = fs.readFileSync("/home/hatch/workspace/user/files/SK_SELAMA_JUN_MASUK_7.40_rehat_20_kosong.roz");
const splBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-d0ecc4ad.spl");
const splSellerBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-ff42f50e.spl");
const splJun411Buf = fs.readFileSync(DIR + "/_audit/rujukan_jun411/main.spl");
const roxJun411Buf = fs.readFileSync(DIR + "/_audit/rujukan_jun411/1796611097_SK SELAMA 2026.rox");
const SHA_SPL = "d0ecc4ad1f0a7d6fd13719eabe7f0bdfc601e87f157f3a1beba8a2a1a262e33f";
const SHA_SPL_SELLER = "ff42f50e40ef611e0c1bfdc50777a62824c4737854c2c01f7cf608abf558402e";
const SHA_ROX_SELLER = "2579c548522689cd5889ad58049e3ed8b5a51d7a68252c2780330343b350df3c";
const SHA_SPL_JUN411 = "81eb7c687f33cc9fd73424976cee62a1dd2bb50af654599f42a1e9143fab058a";
const SHA_ROX_JUN411 = "8f3f1f2df9dec1a1afc94f6b2c3bc14146d76006a1ed02e529320864963d4718";
const SHA_ZIP_V10 = "5da24a106ee574ebb78cad320a4490d8be8d25d5a6dd7fe9d7993b75bfd5922d";
const SHA_ZIP_V11 = "7c223f42e56b94196825c10a5760470180cab9decebf2b6c623c12c0bd49002b";
// Slip olok-olok v2.0: PNG mini (bait kepala PNG + isi rawak kecil).
const slipPngBuf = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("SLIP-BAYARAN-OLOK-OLOK")]);
const slipB64Png = slipPngBuf.toString("base64");

const sha = (b) => crypto.createHash("sha256").update(Buffer.from(b)).digest("hex");
const bezaBait = (a, b) => {
  if (a.length !== b.length) return { sama: false, sebab: "panjang " + a.length + " vs " + b.length };
  const d = [];
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d.push(i);
  return { sama: d.length === 0, beza: d };
};

let LULUS = 0, GAGAL = 0;
const gagalButir = [];
function uji(nama, syarat, butir) {
  if (syarat) { LULUS++; console.log("  LULUS  " + nama); }
  else { GAGAL++; gagalButir.push(nama + (butir ? " — " + butir : "")); console.log("  GAGAL  " + nama + (butir ? " — " + butir : "")); }
}
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
async function tunggu(fn, ms) {
  const akhir = Date.now() + (ms || 2000);
  while (Date.now() < akhir) { try { if (fn()) return true; } catch (e) {} await tidur(25); }
  return !!fn();
}

/* ---------- mock backend v2.0 (tiruan Code.gs v2.0: PIN disemak di server) ----------
   Beza dari mock v1.3: submit WAJIB ada slip (mime disahkan, maks 5MB) dan
   simpan slipB64/slipNama/slipMime; listAll/listSaya pulangkan slipNama +
   adaSlip; aksi baharu getSlip (PIN wajib); ping pulangkan versi "v2.0";
   tukarPin benar-benar tukar PIN mock (PIN lama ditolak selepas tukar). */
let PIN_MOCK = "202020"; // tiruan tab "admin key" A1 (Code.gs v2.0)
const MIME_SLIP = ["image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf"];
const storMock = [];
const pinDiterima = [];
function mockFetch(url, opts) {
  const badan = JSON.parse(opts.body);
  const tindakan = badan.tindakan;
  let hasil;
  const perlukanPin = ["listAll", "getRoz", "getSlip", "uploadHasil", "deleteSubmission", "tukarPin"];
  if (perlukanPin.includes(tindakan)) pinDiterima.push(badan.pin);
  const senaraiRingkas = (r) => ({ id: r.id, tarikh: r.tarikh, kod: r.kod, namaPendek: r.namaPendek, namaFail: r.namaFail, status: r.status, tarikhMula: r.tarikhMula, tarikhAkhir: r.tarikhAkhir, slipNama: r.slipNama || "", adaSlip: !!r.slipB64 });
  if (tindakan === "ping") hasil = { ok: true, mod: "mock", versi: "v2.0" };
  else if (tindakan === "submit") {
    if (!badan.slipB64 || !badan.slipNama) hasil = { ok: false, ralat: "Slip pembayaran diperlukan — muat naik slip (gambar atau PDF)." };
    else if (MIME_SLIP.indexOf(badan.slipMime || "") < 0) hasil = { ok: false, ralat: "Slip mesti gambar (JPEG/PNG/GIF/WebP) atau PDF." };
    else if (Math.floor(String(badan.slipB64).replace(/\s/g, "").length * 3 / 4) > 5 * 1024 * 1024) hasil = { ok: false, ralat: "Slip melebihi had 5 MB." };
    else {
      const rekod = { id: "MOCK-" + (storMock.length + 1), tarikh: "2026-12-07", kod: String(badan.kod).toUpperCase(), namaPendek: String(badan.namaPendek).toUpperCase(), namaFail: badan.namaFail, status: "Baru", tarikhMula: "", tarikhAkhir: "", rozB64: badan.rozB64, splB64: "", roxB64: "", slipB64: badan.slipB64, slipNama: badan.slipNama, slipMime: badan.slipMime };
      storMock.push(rekod);
      hasil = { ok: true, id: rekod.id };
    }
  } else if (tindakan === "listAll") {
    if (badan.pin !== PIN_MOCK) hasil = { ok: false, ralat: "PIN salah." };
    else hasil = { ok: true, senarai: storMock.map(senaraiRingkas) };
  } else if (tindakan === "listSaya") {
    const kod = String(badan.kod || "").toUpperCase();
    hasil = { ok: true, senarai: storMock.filter((r) => r.kod === kod).map(senaraiRingkas) };
  } else if (tindakan === "getRoz") {
    if (badan.pin !== PIN_MOCK) hasil = { ok: false, ralat: "PIN salah." };
    else {
      const r = storMock.find((x) => x.id === badan.id);
      hasil = r ? { ok: true, rozB64: r.rozB64, namaFail: r.namaFail, kod: r.kod, namaPendek: r.namaPendek } : { ok: false, ralat: "Permohonan tidak dijumpai." };
    }
  } else if (tindakan === "getSlip") {
    if (badan.pin !== PIN_MOCK) hasil = { ok: false, ralat: "PIN salah." };
    else {
      const r = storMock.find((x) => x.id === badan.id);
      hasil = (r && r.slipB64) ? { ok: true, slipB64: r.slipB64, slipNama: r.slipNama, slipMime: r.slipMime } : { ok: false, ralat: "Slip tiada." };
    }
  } else if (tindakan === "uploadHasil") {
    if (badan.pin !== PIN_MOCK) hasil = { ok: false, ralat: "PIN salah." };
    else {
      const r = storMock.find((x) => x.id === badan.id);
      if (!r) hasil = { ok: false, ralat: "Permohonan tidak dijumpai." };
      else { r.status = "Siap"; r.tarikhMula = badan.tarikhMula; r.tarikhAkhir = badan.tarikhAkhir; r.splB64 = badan.splB64; r.roxB64 = badan.roxB64; hasil = { ok: true }; }
    }
  } else if (tindakan === "ambilHasil") {
    const r = storMock.find((x) => x.id === badan.id);
    if (!r || r.status !== "Siap") hasil = { ok: false, ralat: "Hasil belum siap." };
    else if (badan.kod && r.kod !== String(badan.kod).toUpperCase()) hasil = { ok: false, ralat: "Kod sekolah tidak sepadan." };
    else hasil = { ok: true, splB64: r.splB64, roxB64: r.roxB64, namaPendek: r.namaPendek, tarikhMula: r.tarikhMula };
  } else if (tindakan === "deleteSubmission") {
    if (badan.pin !== PIN_MOCK) hasil = { ok: false, ralat: "PIN salah." };
    else { const i = storMock.findIndex((x) => x.id === badan.id); if (i >= 0) storMock.splice(i, 1); hasil = { ok: true }; }
  } else if (tindakan === "tukarPin") {
    if (badan.pin !== PIN_MOCK) hasil = { ok: false, ralat: "PIN lama salah." };
    else if (!/^\d{6}$/.test(String(badan.pinBaru || ""))) hasil = { ok: false, ralat: "PIN baharu mesti 6 digit." };
    else { PIN_MOCK = String(badan.pinBaru); hasil = { ok: true }; }
  } else hasil = { ok: false, ralat: "Tindakan tidak dikenali: " + tindakan };
  return Promise.resolve({ json: () => Promise.resolve(hasil) });
}

/* ---------- muat index.html ke jsdom ---------- */
const vc = new VirtualConsole();
const ralatJsdom = [];
// NOTA harness (pola ujian-arc7.cjs): jsdom tidak laksana window.scrollTo() —
// ia dilapor sebagai jsdomError walaupun app sudah bungkusnya dalam
// try/catch (arcTunjukWajah panggil scrollTo semasa muat). Pelayar sebenar
// ada scrollTo, jadi mesej itu sahaja ditapis (bukan ralat app).
vc.on("jsdomError", (e) => { const m = String((e && e.message) || e); if (m.indexOf("Window's scrollTo()") < 0) ralatJsdom.push(m); });
const dom = new JSDOM(html, {
  url: "https://example.com/",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(window) { window.fetch = mockFetch; }
});
const window = dom.window;
const document = window.document;
const ARC1 = window.ARC1;

function failKeInput(inputEl, buf, nama, jenis) {
  const f = new window.File([new window.Uint8Array(buf)], nama, jenis ? { type: jenis } : {});
  Object.defineProperty(inputEl, "files", { value: [f], configurable: true });
  inputEl.dispatchEvent(new window.Event("change"));
}

(async () => {
  console.log("== Ujian Penukar Relief aSc v2.0 — Komersial (salinan -v20 dari arc3-v13) ==");
  const keBaitJsdom = (buf) => new window.Uint8Array(buf);
  const spl = keBaitJsdom(splBuf);
  const roz = keBaitJsdom(rozBuf);
  const rozJun = keBaitJsdom(rozJunBuf);
  // Hurai blok guru dari main.spl (offset 2766; blok = nama + 1 + 1 + 1284/1280 bait sifar) -> [{nama, sel6, sel2}]
  const huraiBlokGuru = (splBait) => {
    const dv = new window.DataView(splBait.buffer, splBait.byteOffset, splBait.byteLength);
    const senarai = [];
    let off = 2766;
    for (let idx = 0; idx < 18; idx++) {
      const n = splBait[off];
      const nama = String.fromCharCode.apply(null, splBait.subarray(off + 1, off + 1 + n));
      off += 1 + n + 8;
      const pan = (idx === 17) ? 1280 : 1284;
      let c6 = 0, c2 = 0;
      for (let k = 0; k < pan; k += 4) { const v = dv.getInt32(off + k, true); if (v === 6) c6++; else if (v === 2) c2++; }
      senarai.push({ nama, sel6: c6, sel2: c2 });
      off += pan;
    }
    return senarai;
  };

  /* §0 — Muat + struktur + versi */
  uji("ARC1 dimuat (tiada ralat jsdom)", !!ARC1 && ralatJsdom.length === 0, ralatJsdom.join(" | ").slice(0, 300));
  uji("pembina v1.0 wujud (huraiRoz/binaSpl/binaRox/janaDariRoz)", typeof ARC1.huraiRoz === "function" && typeof ARC1.binaSpl === "function" && typeof ARC1.binaRox === "function" && typeof ARC1.janaDariRoz === "function");
  uji("laluan tampal-tarikh v1.1 kekal (tampalTarikhSpl/tampalTahunRox)", typeof ARC1.tampalTarikhSpl === "function" && typeof ARC1.tampalTahunRox === "function");
  uji("sekatan 0 guru wujud (semakAdaGuru)", typeof ARC1.semakAdaGuru === "function");
  uji("tiada kod app lama v4.x (ste_)", !/ste_admin|ste_pin|DigitalTimetable|ste-v4/.test(html), "kesan kod v4.x");
  uji("tiada UI Templat Sekolah (btnSimpanTemplat/kodTemplat)", !/btnSimpanTemplat|kodTemplat|failTemplat/.test(html));
  uji("ID PPKI 6 EXORA disematkan 1bbbfde81d2d5390", html.includes('"PPKI 6 EXORA":"1bbbfde81d2d5390"'));
  uji("pepijat nama tahun-data dibaiki (tahunData tiada)", !/tahunData/.test(html));
  uji("hurai bilik longgar (KELAS; dalam 40 bait)", /indexOf\("KELAS;"\)<0/.test(html) && /j\+2, 40\)/.test(html));
  const baris5 = html.split("\n")[4];
  uji("index.html baris 5 = skrip WEB_APP_URL tepat", /^<script>const WEB_APP_URL = "https:\/\/script\.google\.com\/macros\/s\/AKfycbzQGUgw2JRBFlp3Ftq05KYbP2fv2tPqsFnioLc3TGKyPTmAT2ZocZhr4TBLixZFcTsb\/exec";/.test(baris5), baris5.slice(0, 100));
  // v2.0: Code.gs ialah tulis semula PENUH (bukan "2 baris berbeza") — semak
  // kandungannya terus: tab "admin key", aksi getSlip, lajur SLIP_ID/SLIP_NAMA,
  // subfolder Slip-Bayaran, had slip 5MB, ping versi v2.0.
  const gs20 = fs.readFileSync(DIR + "/Code.gs", "utf8");
  uji("Code.gs v2.0: tab 'admin key' + getSlip + SLIP_ID/SLIP_NAMA + Slip-Bayaran + had slip 5MB + ping v2.0",
    gs20.includes("admin key") && gs20.includes("getSlip") && gs20.includes("SLIP_ID") && gs20.includes("SLIP_NAMA") && gs20.includes("Slip-Bayaran") && gs20.includes("HAD_SLIP_BAIT") && gs20.includes("versi: 'v2.0'"));
  uji("sw.js cache baharu arc-relief-v2-0", fs.readFileSync(DIR + "/sw.js", "utf8").includes("arc-relief-v2-0"));
  uji("zip v1.0 tidak berubah (SHA 5da24a10…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.0-Baru.zip")) === SHA_ZIP_V10);
  uji("zip v1.1 tidak berubah (SHA 7c223f42…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.1-Tukar-Tarikh-Sahaja.zip")) === SHA_ZIP_V11);
  uji("fail asal seller ff42 terbenam (SHA ff42f50e…)", ARC1.splAsalSha === SHA_SPL_SELLER && sha(ARC1.b64KeBait(ARC1.splAsalB64)) === SHA_SPL_SELLER, ARC1.splAsalSha);
  uji("templat d0ec masih terbenam untuk laluan tampal-tarikh", ARC1.templatSkSelamaSha === SHA_SPL && sha(ARC1.b64KeBait(ARC1.templatSkSelamaB64)) === SHA_SPL);
  uji("pemalar grid: int32[2] Mod A = 34, 3 nama TIADA_ENAM", ARC1.int32_2ModA === 34 && JSON.stringify(ARC1.tiadaEnam) === JSON.stringify(["ZULKIFLI BIN WAN SEMAN", "ZAMRI BIN ABDOL RAHMAN", "NORLIZA BT DOLLAH"]), JSON.stringify(ARC1.tiadaEnam));
  uji("fungsi grid dieksport (cariGridRoz/gridEnamBait)", typeof ARC1.cariGridRoz === "function" && typeof ARC1.gridEnamBait === "function");

  /* §1 — SHA-256 tulen JS */
  const abc = new window.Uint8Array([97, 98, 99]);
  uji("SHA-256('abc') betul", ARC1.sha256Hex(abc) === "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", ARC1.sha256Hex(abc));
  uji("SHA-256 main.spl asal = d0ecc4ad…", ARC1.sha256Hex(spl) === SHA_SPL, ARC1.sha256Hex(spl).slice(0, 16));
  const splSeller = keBaitJsdom(splSellerBuf);
  uji("SHA-256 fail asal seller = ff42f50e…", ARC1.sha256Hex(splSeller) === SHA_SPL_SELLER, ARC1.sha256Hex(splSeller).slice(0, 16));
  uji("SHA-256 .roz asal = 2579c548… (sama .rox seller)", ARC1.sha256Hex(roz) === SHA_ROX_SELLER);

  /* §2 — Hurai SK SELAMA */
  const data = ARC1.huraiRoz(roz);
  uji("hurai 2026: sekolah SEKOLAH KEBANGSAAN SELAMA (K)", data.sekolah === "SEKOLAH KEBANGSAAN SELAMA (K)", data.sekolah);
  uji("hurai 2026: tahun 2026 + nama pendek SK SELAMA", data.tahun === "2026" && data.namaPendek === "SK SELAMA", data.tahun + " / " + data.namaPendek);
  uji("hurai 2026: 18 guru / 25 subjek / 17 kelas / 11 bilik", data.guru.length === 18 && data.subjek.length === 25 && data.kelas.length === 17 && data.bilik.length === 11, [data.guru.length, data.subjek.length, data.kelas.length, data.bilik.length].join("/"));

  /* §3 — E2E SK SELAMA 1/12/2026 (cap masa seller) = SAMA BAIK fail asal seller ff42 (semakan grid v1.2) */
  const j1 = ARC1.janaDariRoz(roz, new Date(2026, 11, 1), 1796574773);
  uji("jana 1/12/2026: Mod A", j1.mod === "A", j1.mod);
  uji("jana 1/12/2026: main.spl SAMA BAIK fail asal seller ff42 (SHA)", sha(j1.spl) === SHA_SPL_SELLER, sha(j1.spl).slice(0, 16));
  uji("jana 1/12/2026: bukti shaAsal = ff42f50e…", j1.bukti.shaAsal === SHA_SPL_SELLER, j1.bukti.shaAsal);
  uji("jana 1/12/2026: main.spl 44304 bait", j1.spl.length === 44304, String(j1.spl.length));
  uji("jana 1/12/2026: .rox SAMA BAIK 2579c548 (SHA)", sha(j1.rox) === SHA_ROX_SELLER, sha(j1.rox).slice(0, 16));
  uji("jana 1/12/2026: .rox 402017 bait", j1.rox.length === 402017, String(j1.rox.length));
  uji("jana 1/12/2026: nama tersimpan 2026 (rox/roz)", j1.namaRox === "1796574773_SK SELAMA 2026.rox" && j1.namaRoz === "SK SELAMA 2026.roz", j1.namaRox + " / " + j1.namaRoz);
  uji("jana 1/12/2026: bukti bezaTemplat 0 bait + bezaNama 0 bait", j1.bukti.bezaTemplat.length === 0 && j1.bukti.bezaNama.length === 0, JSON.stringify(j1.bukti.bezaTemplat) + " / " + JSON.stringify(j1.bukti.bezaNama));
  uji("namaRoxDariSpl baca nama dari spl", ARC1.namaRoxDariSpl(j1.spl) === "1796574773_SK SELAMA 2026.rox", ARC1.namaRoxDariSpl(j1.spl));
  const bD0 = bezaBait(j1.spl, spl);
  uji("jana 1/12/2026: vs fail berfungsi d0ec = tepat 2,851 bait berbeza, termasuk @8", bD0.beza.length === 2851 && bD0.beza.includes(8), "beza=" + bD0.beza.length + " @8:" + bD0.beza.includes(8) + " pertama=" + JSON.stringify(bD0.beza.slice(0, 4)));

  /* §3b — Grid guru (sel 6) + int32[2] (semakan v1.2, sasaran ff42) */
  const gridRoz = ARC1.cariGridRoz(roz);
  uji("grid .roz ditemui: 17 kelompok, offset pertama 257798", gridRoz.dijumpai === true && gridRoz.offsetPertama === 257798 && gridRoz.bilanganKelompok === 17, JSON.stringify(gridRoz));
  const gridBait = ARC1.gridEnamBait(roz);
  let kiraEnamGrid = 0;
  for (let i = 0; i < 1280; i += 4) if (gridBait[i] === 6) kiraEnamGrid++;
  uji("gridEnamBait: 1280 bait, tepat 190 sel 6", gridBait.length === 1280 && kiraEnamGrid === 190, gridBait.length + " bait / " + kiraEnamGrid + " sel 6");
  const gridTiada = ARC1.cariGridRoz(new window.Uint8Array([1, 2, 3, 4, 5]));
  uji("cariGridRoz: tiada grid dalam bait rawak", gridTiada.dijumpai === false && gridTiada.offsetPertama === -1 && gridTiada.bilanganKelompok === 0);
  const blokJ1 = huraiBlokGuru(j1.spl);
  const blokD0 = huraiBlokGuru(spl);
  uji("grid: 15 guru tepat 190 sel 6 setiap seorang", blokJ1.filter((b) => b.sel6 === 190).length === 15, JSON.stringify(blokJ1.map((b) => b.nama + "=" + b.sel6)));
  const TIADA_ENAM = ["ZULKIFLI BIN WAN SEMAN", "ZAMRI BIN ABDOL RAHMAN", "NORLIZA BT DOLLAH"];
  uji("grid: 3 guru TIADA_ENAM tepat 0 sel 6", TIADA_ENAM.every((nm) => { const b = blokJ1.find((x) => x.nama === nm); return b && b.sel6 === 0; }), JSON.stringify(blokJ1.filter((b) => b.sel6 === 0).map((b) => b.nama)));
  uji("grid: sel 2 kekal 55 kesemuanya", blokJ1.reduce((a, b) => a + b.sel2, 0) === 55, "jumlah=" + blokJ1.reduce((a, b) => a + b.sel2, 0));
  uji("grid: sel 2 setiap guru SAMA seperti d0ec", blokJ1.every((b, i) => b.sel2 === blokD0[i].sel2 && b.nama === blokD0[i].nama), JSON.stringify(blokJ1.map((b, i) => b.nama + ":" + b.sel2 + "/" + blokD0[i].sel2)));
  uji("grid: d0ec 0 sel 6 untuk SEMUA guru (pengesahan asas)", blokD0.every((b) => b.sel6 === 0), JSON.stringify(blokD0.map((b) => b.sel6)));
  uji("int32[2] Mod A = 34 (ff42)", new window.DataView(j1.spl.buffer, j1.spl.byteOffset, j1.spl.byteLength).getInt32(8, true) === 34, String(new window.DataView(j1.spl.buffer, j1.spl.byteOffset, j1.spl.byteLength).getInt32(8, true)));
  const dataTanpaRoz = Object.assign({}, data);
  delete dataTanpaRoz.rozBait;
  const jTanpaRoz = ARC1.binaSpl(dataTanpaRoz, new Date(2026, 11, 1), 1796574773);
  uji("grid sandaran: binaSpl tanpa rozBait (corak tetap) tetap SAMA BAIK ff42", sha(jTanpaRoz.spl) === SHA_SPL_SELLER, sha(jTanpaRoz.spl).slice(0, 16));

  /* §4 — 7/12/2026: tepat 1 bait @20; cap masa lain tetap lulus bukti */
  const j7 = ARC1.janaDariRoz(roz, new Date(2026, 11, 7), 1796574773);
  const b7 = bezaBait(j7.spl, splSeller);
  uji("jana 7/12/2026: tepat 1 bait berbeza @20 vs fail asal seller ff42", b7.beza.length === 1 && b7.beza[0] === 20, JSON.stringify(b7.beza));
  uji("jana 7/12/2026: bukti bezaTemplat = [{20, 1->7}]", j7.bukti.bezaTemplat.length === 1 && j7.bukti.bezaTemplat[0].offset === 20 && j7.bukti.bezaTemplat[0].dari === 1 && j7.bukti.bezaTemplat[0].ke === 7, JSON.stringify(j7.bukti.bezaTemplat));
  const j7lain = ARC1.janaDariRoz(roz, new Date(2026, 11, 7), 1796611097);
  const b7lain = bezaBait(j7lain.spl, j7.spl);
  uji("jana 7/12/2026 cap masa lain: bukti lulus, beza hanya aksara cap masa dalam nama .rox", j7lain.bukti.bezaNama.length > 0 && j7lain.bukti.bezaNama.length <= 10 && j7lain.namaRox === "1796611097_SK SELAMA 2026.rox", "bezaNama=" + j7lain.bukti.bezaNama.length + " nama=" + j7lain.namaRox);
  uji("jana 7/12/2026 cap masa lain: tarikh @20/24/28 = 7/12/2026", ARC1.bacaTarikhSpl(j7lain.spl).hari === 7 && ARC1.bacaTarikhSpl(j7lain.spl).bulan === 12 && ARC1.bacaTarikhSpl(j7lain.spl).tahun === 2026, JSON.stringify(ARC1.bacaTarikhSpl(j7lain.spl)));

  /* §5 — 1/1/2027 (tahun sasaran berbeza): bukti benarkan medan nama */
  const j27 = ARC1.janaDariRoz(roz, new Date(2027, 0, 1), 1796574773);
  uji("jana 1/1/2027: Mod A (tidak DISEKAT)", j27.mod === "A", j27.mod);
  uji("jana 1/1/2027: bezaTarikh = 2 bait @24,28", j27.bukti.bezaTarikh.length === 2 && j27.bukti.bezaTarikh.map((x) => x.offset).join(",") === "24,28", JSON.stringify(j27.bukti.bezaTarikh.map((x) => x.offset)));
  uji("jana 1/1/2027: bezaNamaMedan = 2 bait (tahun dalam .rox/.roz)", j27.bukti.bezaNamaMedan.length === 2, JSON.stringify(j27.bukti.bezaNamaMedan.map((x) => x.offset)));
  uji("jana 1/1/2027: nama tersimpan guna tahun sasaran 2027", j27.namaRox === "1796574773_SK SELAMA 2027.rox" && j27.namaRoz === "SK SELAMA 2027.roz", j27.namaRox + " / " + j27.namaRoz);
  uji("jana 1/1/2027: .rox label tahun 2027 @355471", String.fromCharCode.apply(null, j27.rox.subarray(355471, 355475)) === "2027");

  /* §6 — Tarikh akhir mula+364 termasuk tahun lompat */
  const akhir = (y, m, d) => { const t = ARC1.tarikhAkhir(new Date(y, m, d)); return t.getFullYear() + "-" + (t.getMonth() + 1) + "-" + t.getDate(); };
  uji("tarikh akhir 1/12/2026 = 30/11/2027", akhir(2026, 11, 1) === "2027-11-30", akhir(2026, 11, 1));
  uji("tarikh akhir 29/2/2028 (lompat) = 27/2/2029", akhir(2028, 1, 29) === "2029-2-27", akhir(2028, 1, 29));
  uji("tarikh akhir 1/1/2027 = 31/12/2027", akhir(2027, 0, 1) === "2027-12-31", akhir(2027, 0, 1));

  /* §7 — UJIAN UNIT PEMBINA Jun (bukan lesen serah — aSc menolak fail ini;
     ia bukti ketepatan pembina sahaja, §5.4 FORMAT.md) */
  const dataJun = ARC1.huraiRoz(rozJun);
  uji("hurai Jun: guru=0, subjek=25, kelas=17, bilik=11 (mesti >0), tahun=2025",
    dataJun.guru.length === 0 && dataJun.subjek.length === 25 && dataJun.kelas.length === 17 && dataJun.bilik.length === 11 && dataJun.tahun === "2025",
    [dataJun.guru.length, dataJun.subjek.length, dataJun.kelas.length, dataJun.bilik.length, dataJun.tahun].join("/"));
  uji("hurai Jun: kelas termasuk PPKI 6 EXORA", dataJun.kelas.some((k) => k.nama === "PPKI 6 EXORA"));
  uji("hurai Jun: 11 bilik nama sama dengan 2026", JSON.stringify(dataJun.bilik.map((b) => b.nama)) === JSON.stringify(data.bilik.map((b) => b.nama)), JSON.stringify(dataJun.bilik.map((b) => b.nama)));
  const splJun = ARC1.binaSpl(dataJun, new Date(2026, 11, 7), 1796611097);
  uji("pembina Jun: main.spl SAMA BAIK rujukan v4.11 (SHA 81eb7c68…)", sha(splJun.spl) === SHA_SPL_JUN411, sha(splJun.spl).slice(0, 16));
  uji("pembina Jun: 18302 bait, header 149/365, tarikh 7/12/2026, Mod B",
    splJun.spl.length === 18302 && splJun.mod === "B" && ARC1.bacaTarikhSpl(splJun.spl).hari === 7 && ARC1.bacaTarikhSpl(splJun.spl).bulan === 12 && ARC1.bacaTarikhSpl(splJun.spl).tahun === 2026,
    splJun.spl.length + " / " + splJun.mod);
  uji("pembina Jun: nama tersimpan tahun sasaran 2026 (bukan 2025)", splJun.namaRox === "1796611097_SK SELAMA 2026.rox" && splJun.namaRoz === "SK SELAMA 2026.roz", splJun.namaRox + " / " + splJun.namaRoz);
  const roxJun = ARC1.binaRox(rozJun, 2026);
  uji("pembina Jun: .rox SAMA BAIK rujukan v4.11 (SHA 8f3f1f2d…)", sha(roxJun) === SHA_ROX_JUN411, sha(roxJun).slice(0, 16));
  uji("pembina Jun: .rox 337459 bait, tepat 1 bait berbeza @290923 vs .roz Jun",
    roxJun.length === 337459 && bezaBait(roxJun, rozJun).beza.length === 1 && bezaBait(roxJun, rozJun).beza[0] === 290923,
    JSON.stringify(bezaBait(roxJun, rozJun).beza));
  const splJunBuf = Buffer.from(splJun.spl);
  const bilikAda = ["PEMULIHAN", "MAKMAL SAINS", "BILIK JQAF", "SURAU", "PUSAT SUMBER SEKOLAH", "INKLUSIF", "BILIK  RBT", "BILIK TAYANGAN", "MAKMAL KOMPUTER", "PADANG", "BALAI BACAAN"]; // "BILIK  RBT" ada DUA ruang dalam .roz asal — salin seadanya
  uji("pembina Jun: main.spl mengandungi kesemua 11 nama bilik", bilikAda.every((n) => splJunBuf.includes(n)), bilikAda.filter((n) => !splJunBuf.includes(n)).join(","));
  const dvJun = new window.DataView(splJun.spl.buffer, splJun.spl.byteOffset, splJun.spl.byteLength);
  uji("pembina Jun: ekor int32 pertama = 0 (offset saiz-16474)", dvJun.getInt32(splJun.spl.length - 16474, true) === 0, String(dvJun.getInt32(splJun.spl.length - 16474, true)));
  uji("pembina Jun: int32[2] Mod B = 6 (bukan 34)", dvJun.getInt32(8, true) === 6, String(dvJun.getInt32(8, true)));
  uji("pembina Jun: namaRoxDariSpl = 1796611097_SK SELAMA 2026.rox", ARC1.namaRoxDariSpl(splJun.spl) === "1796611097_SK SELAMA 2026.rox", ARC1.namaRoxDariSpl(splJun.spl));

  /* §8 — SEKATAN 0 GURU di aliran utama (keputusan aSc 7/12/2026) */
  let sekatFn = null;
  try { ARC1.janaDariRoz(rozJun, new Date(2026, 11, 7), 1796611097); }
  catch (e) { sekatFn = e; }
  uji("aliran utama (fungsi): janaDariRoz Jun LEMPAR ralat", !!sekatFn, sekatFn ? "" : "tiada ralat — fail dibina!");
  uji("aliran utama (fungsi): mesej mengandungi 'tiada guru' + 'substitution data were damaged'",
    !!sekatFn && /tiada guru/.test(sekatFn.message) && /substitution data were damaged/.test(sekatFn.message), sekatFn ? sekatFn.message.slice(0, 160) : "");
  uji("aliran utama (fungsi): kod ralat TIADA_GURU", !!sekatFn && sekatFn.arcKod === "TIADA_GURU", sekatFn ? String(sekatFn.arcKod) : "");
  let sekatSemak = null;
  try { ARC1.semakAdaGuru(dataJun); } catch (e) { sekatSemak = e; }
  uji("semakAdaGuru: lempar untuk data Jun (0 guru)", !!sekatSemak && sekatSemak.arcKod === "TIADA_GURU");
  let semakLulus = true;
  try { ARC1.semakAdaGuru(data); } catch (e) { semakLulus = false; }
  uji("semakAdaGuru: lulus untuk data 2026 (18 guru)", semakLulus);
  // DOM E2E: pilih fail Jun di tab utama -> mesej sekat + butang Jana lumpuh + ringkasan kekal
  failKeInput(document.getElementById("failRozUtama"), rozJunBuf, "SK SELAMA JUN MASUK 7.40 rehat 20 kosong.roz");
  const domJunOk = await tunggu(() => /tiada guru/.test(document.getElementById("amaranRoz").textContent || ""));
  uji("Alatan Admin tabRoz (DOM): pilih .roz Jun -> mesej 'tiada guru' dipaparkan", domJunOk, (document.getElementById("amaranRoz").textContent || "").slice(0, 160));
  uji("Alatan Admin tabRoz (DOM): mesej sebut 'substitution data were damaged' + 7/12/2026",
    /substitution data were damaged/.test(document.getElementById("amaranRoz").textContent || "") && /7\/12\/2026/.test(document.getElementById("amaranRoz").textContent || ""));
  uji("Alatan Admin tabRoz (DOM): butang Jana & Muat Turun ZIP DILUMPUHKAN untuk Jun", document.getElementById("btnJanaRoz").disabled === true);
  uji("Alatan Admin tabRoz (DOM): ringkasan masih tunjuk 0 guru / 25 / 17 / 11 (bukan ralat baca)",
    document.getElementById("ringGuru").textContent === "0" && document.getElementById("ringSubjek").textContent === "25" && document.getElementById("ringKelas").textContent === "17" && document.getElementById("ringBilik").textContent === "11",
    [document.getElementById("ringGuru").textContent, document.getElementById("ringSubjek").textContent, document.getElementById("ringKelas").textContent, document.getElementById("ringBilik").textContent].join("/"));
  uji("Alatan Admin tabRoz (DOM): tiada panel bukti / butang muat turun kekal lumpuh",
    document.getElementById("buktiRoz").innerHTML === "" && document.getElementById("btnMuatRoz").disabled === true);
  // DOM E2E: pilih fail 2026 -> butang Jana aktif semula
  failKeInput(document.getElementById("failRozUtama"), rozBuf, "SK SELAMA 2026.roz");
  const dom2026Ok = await tunggu(() => document.getElementById("btnJanaRoz").disabled === false);
  uji("Alatan Admin tabRoz (DOM): pilih .roz 2026 -> butang Jana AKTIF", dom2026Ok);
  uji("Alatan Admin tabRoz (DOM): ringkasan 2026 = 18 / 25 / 17 / 11",
    document.getElementById("ringGuru").textContent === "18" && document.getElementById("ringBilik").textContent === "11");

  /* §9 — Tolak fail bukan-.roz */
  let tolakRawak = false;
  try { ARC1.huraiRoz(new window.Uint8Array([1, 2, 3, 65, 66, 67, 68, 69, 70])); } catch (e) { tolakRawak = /bukan fail \.roz|#1166/.test(e.message); }
  uji("tolak bait rawak (tiada #1166/#1167)", tolakRawak);
  let tolakTeks = false;
  try { ARC1.huraiRoz(keBaitJsdom(Buffer.from("Hello world, ini bukan fail aSc langsung.".repeat(20)))); } catch (e) { tolakTeks = /bukan fail \.roz|#1166/.test(e.message); }
  uji("tolak fail teks (bukan .roz)", tolakTeks);
  let tolakJana = false;
  try { ARC1.janaDariRoz(new window.Uint8Array([9, 9, 9]), new Date(2026, 11, 7)); } catch (e) { tolakJana = /bukan fail \.roz|#1166/.test(e.message); }
  uji("janaDariRoz tolak fail bukan-.roz", tolakJana);

  /* §10 — Tolak tarikh 1993 / luar julat */
  let tolak1993 = false;
  try { ARC1.janaDariRoz(roz, new Date(1993, 0, 1)); } catch (e) { tolak1993 = /1993/.test(e.message); }
  uji("janaDariRoz tolak Tarikh Mula 1993", tolak1993);
  let tolak1999 = false;
  try { ARC1.janaDariRoz(roz, new Date(1999, 11, 31)); } catch (e) { tolak1999 = /2000–2100|di luar julat/.test(e.message); }
  uji("janaDariRoz tolak tahun 1999 (luar 2000-2100)", tolak1999);
  uji("inputKeTarikh tolak 29/2/2027 (bukan lompat)", ARC1.inputKeTarikh("2027-02-29") === null);
  uji("inputKeTarikh terima 29/2/2028 (lompat)", ARC1.inputKeTarikh("2028-02-29") !== null);

  /* §11 — Laluan kedua tampal-tarikh (spot check) */
  const h7 = ARC1.tampalTarikhSpl(spl, new Date(2026, 11, 7));
  const b11 = bezaBait(h7.spl, spl);
  uji("tampal 7/12/2026: tepat 1 bait @20", b11.beza.length === 1 && b11.beza[0] === 20, JSON.stringify(b11.beza));
  uji("tampal 7/12/2026: saiz sama 44304 + SHA lama d0ecc4ad", h7.saizAsal === 44304 && h7.saizBaru === 44304 && h7.shaLama === SHA_SPL);
  let tolakT93 = false;
  try {
    const t93 = keBaitJsdom(splBuf);
    const dv = new window.DataView(t93.buffer);
    dv.setInt32(20, 1, true); dv.setInt32(24, 1, true); dv.setInt32(28, 1993, true);
    ARC1.tampalTarikhSpl(t93, new Date(2026, 11, 7));
  } catch (e) { tolakT93 = /templat kosong/.test(e.message); }
  uji("tampal: tolak templat kosong 1/1/1993", tolakT93);
  let tolakHdr = false;
  try {
    const rosak = keBaitJsdom(splBuf);
    new window.DataView(rosak.buffer).setInt32(0, 999, true);
    ARC1.tampalTarikhSpl(rosak, new Date(2026, 11, 7));
  } catch (e) { tolakHdr = /bukan main\.spl|149\/365/.test(e.message); }
  uji("tampal: tolak fail header salah (149 -> 999)", tolakHdr);
  const r27 = ARC1.tampalTahunRox(roz, 2027);
  uji(".rox 2026->2027: tepat 1 bait @355474", bezaBait(r27.rox, roz).beza.length === 1 && bezaBait(r27.rox, roz).beza[0] === 355474, JSON.stringify(bezaBait(r27.rox, roz).beza));

  /* §12 — ZIP E2E SK SELAMA (jana -> ZIP -> unzip -t) */
  const zip = ARC1.binaZip([{ nama: "main.spl", data: j7.spl }, { nama: j7.namaRox, data: j7.rox }]);
  fs.mkdirSync("/tmp/arc3", { recursive: true });
  fs.writeFileSync("/tmp/arc3/ujian.zip", Buffer.from(zip));
  let unzipOk = false, unzipOut = "";
  try { unzipOut = execFileSync("unzip", ["-t", "/tmp/arc3/ujian.zip"], { encoding: "utf8" }); unzipOk = /No errors detected/.test(unzipOut); }
  catch (e) { unzipOut = String((e && e.stdout) || e.message || e); }
  uji("ZIP SK SELAMA: unzip -t sah (CRC betul)", unzipOk, unzipOut.slice(0, 200));
  const cariEocd = (() => { for (let i = zip.length - 22; i >= 0; i--) { if (zip[i] === 0x50 && zip[i + 1] === 0x4b && zip[i + 2] === 0x05 && zip[i + 3] === 0x06) return i; } return -1; })();
  const bilPusat = zip[cariEocd + 10] | (zip[cariEocd + 11] << 8);
  uji("ZIP SK SELAMA: 2 entri + nama main.spl / 1796574773_SK SELAMA 2026.rox", bilPusat === 2 && j7.namaRox === "1796574773_SK SELAMA 2026.rox", "bil=" + bilPusat);
  uji("CRC32('123456789') = 0xCBF43926", ARC1.crc32(new window.Uint8Array([49, 50, 51, 52, 53, 54, 55, 56, 57])) === 0xCBF43926);

  /* §13 — KOMERSIAL (v2.0): penyerahan Jun DITOLAK melalui wajah PEMBELI,
     2026 diterima. (Portal lama dibuang — tiada lagi tabBtnPortal/kodSekolah/
     namaPendekGuru/failRozPortal/btnHantar/statusHantar.)
     Jun disekat AWAL oleh pengendali failRozBeli (hurai + semakAdaGuru)
     sebelum butang Hantar sempat ditekan — tiada permohonan dicipta. */
  const panggil = ARC1.panggilBackend;
  // Mock v2.0: submit tanpa slip DITOLAK (semantik backend baharu).
  const tanpaSlipMock = await panggil("submit", { kod: "KBA1008", namaPendek: "SK SELAMA", namaFail: "SK_SELAMA_2026.roz", rozB64: ARC1.baitKeB64(roz) });
  failKeInput(document.getElementById("failRozBeli"), rozJunBuf, "SK SELAMA JUN MASUK 7.40 rehat 20 kosong.roz", "application/octet-stream");
  const submitJunDitolak = await tunggu(() => /tiada guru/.test(document.getElementById("statusBeli").textContent || ""));
  uji("Pembeli (DOM): pilih .roz Jun -> DITOLAK dengan mesej 'tiada guru'", submitJunDitolak, (document.getElementById("statusBeli").textContent || "").slice(0, 160));
  // Hantar paksa selepas ditolak (kod + slip lengkap) — tetap tiada fail .roz sah.
  document.getElementById("kodBeli").value = "KBA1008";
  failKeInput(document.getElementById("failSlipBeli"), slipPngBuf, "slip-bayaran.png", "image/png");
  await tidur(150);
  document.getElementById("btnHantarBeli").click();
  await tidur(100);
  uji("Pembeli (DOM): tiada permohonan Jun dicipta (stor mock masih 0, walau Hantar ditekan paksa) + mock tolak submit tanpa slip", storMock.length === 0 && tanpaSlipMock.ok === false && /Slip/.test(tanpaSlipMock.ralat || ""), "stor=" + storMock.length + " tanpaSlip=" + JSON.stringify(tanpaSlipMock));
  failKeInput(document.getElementById("failRozBeli"), rozBuf, "SK SELAMA 2026.roz", "application/octet-stream");
  const terima2026 = await tunggu(() => /fail diterima/.test(document.getElementById("infoSekolahBeli").textContent || ""));
  uji("Pembeli (DOM): pilih .roz 2026 -> sekolah diterima", terima2026, (document.getElementById("infoSekolahBeli").textContent || "").slice(0, 120));
  document.getElementById("kodBeli").value = "KBA1008";
  failKeInput(document.getElementById("failSlipBeli"), slipPngBuf, "slip-bayaran.png", "image/png");
  await tidur(150);
  document.getElementById("btnHantarBeli").click();
  const submit2026Ok = await tunggu(() => /Dihantar!/.test(document.getElementById("statusBeli").textContent || ""));
  uji("Pembeli (DOM): hantar .roz 2026 + kod + slip DITERIMA", submit2026Ok, (document.getElementById("statusBeli").textContent || "").slice(0, 160));
  uji("Pembeli (DOM): 1 permohonan dalam stor mock", storMock.length === 1, "stor=" + storMock.length);
  const id2026 = storMock[0].id;

  /* §14 — KOMERSIAL (v2.0): permohonan 0 guru (lama) DITOLAK di Jana Admin +
     sandaran TIDAK digunakan. (Portal lama dibuang — Jun tidak boleh dihantar
     melalui pembeli lagi, jadi rekod Jun lama dibuat terus melalui backend,
     seperti laluan pintas ujian v1.3; admin Jana hanya untuk rekod yang wujud.)
     Butang admin kini "Jana" pada baris jadual #badanJadual (bukan lagi
     "Pilih untuk Jana" dalam #senaraiAdmin). */
  const hantarJunLama = await panggil("submit", { kod: "KBA1008", namaPendek: "SK SELAMA", namaFail: "SK SELAMA JUN MASUK 7.40 rehat 20 kosong.roz", rozB64: ARC1.baitKeB64(rozJun), slipB64: slipB64Png, slipNama: "slip-bayaran.png", slipMime: "image/png" });
  uji("Komersial mock: permohonan Jun lama wujud (laluan pintas ujian, dengan slip)", hantarJunLama.ok === true && storMock.length === 2, JSON.stringify(hantarJunLama));
  const idJunLama = hantarJunLama.id;
  // Simpan templat lama dahulu — untuk buktikan sandaran TIDAK digunakan untuk 0 guru
  await ARC1.templatSimpan("KBA1008", ARC1.baitKeB64(spl));
  const tmplAda = await ARC1.templatBaca("KBA1008");
  uji("Komersial mock: templat lama KBA1008 tersimpan (sandaran sedia)", tmplAda !== null && sha(ARC1.b64KeBait(tmplAda)) === SHA_SPL);
  document.getElementById("linkAdmin").click();
  await tidur(50);
  uji("Komersial (DOM): klik Master Admin -> wajah admin kelihatan", !document.getElementById("wajahAdmin").classList.contains("sembunyi") && document.getElementById("wajahPembeli").classList.contains("sembunyi"));
  document.getElementById("pinAdmin2").value = "202020";
  document.getElementById("btnLoginAdmin2").click();
  const loginOk = await tunggu(() => !document.getElementById("adminDash").classList.contains("sembunyi"));
  uji("Komersial (DOM): log masuk admin PIN betul", loginOk);
  // Cari baris "Jana" bagi permohonan Jun lama dalam jadual admin
  const barisJun = Array.from(document.querySelectorAll("#badanJadual tr")).find((tr) => /JUN/.test(tr.textContent || ""));
  uji("Komersial (DOM): permohonan Jun lama tersenarai dalam jadual admin", !!barisJun);
  const btnJanaJun = barisJun ? Array.from(barisJun.querySelectorAll("button")).find((b) => b.textContent === "Jana") : null;
  uji("Komersial (DOM): butang Jana (Jun) wujud pada baris itu", !!btnJanaJun);
  if (btnJanaJun) btnJanaJun.click();
  const janaJunInfo = await tunggu(() => /tiada guru/.test(document.getElementById("janaTemplatInfo2").textContent || ""));
  uji("Komersial (DOM): klik Jana (Jun lama) -> info sekat 'tiada guru'", janaJunInfo, (document.getElementById("janaTemplatInfo2").textContent || "").slice(0, 200));
  uji("Komersial (DOM): butang Jana & Simpan Hasil DILUMPUHKAN untuk Jun", document.getElementById("btnJanaAdmin2").disabled === true);
  // Paksa aktifkan (simulasi keadaan lumba) -> handler mesti tetap sekat + jangan sandaran
  document.getElementById("tarikhMulaAdmin2").value = "2026-12-07";
  document.getElementById("btnJanaAdmin2").disabled = false;
  document.getElementById("btnJanaAdmin2").click();
  const janaJunSekat = await tunggu(() => /tiada guru/.test(document.getElementById("statusJanaAdmin2").textContent || ""));
  uji("Komersial (DOM): Jana paksa untuk Jun -> DITOLAK 'tiada guru'", janaJunSekat, (document.getElementById("statusJanaAdmin2").textContent || "").slice(0, 200));
  const senaraiJun = await panggil("listAll", { pin: "202020" });
  const rekodJun = senaraiJun.senarai.find((r) => r.id === idJunLama);
  uji("Komersial mock: permohonan Jun kekal 'Baru' (tiada uploadHasil, sandaran TIDAK digunakan)", !!rekodJun && rekodJun.status === "Baru", rekodJun ? rekodJun.status : "tiada rekod");

  /* §15 — KOMERSIAL (v2.0): aliran penuh SK SELAMA (pembina -> ZIP sama bait).
     Admin Jana melalui butang "Jana" pada baris #badanJadual (bukan lagi
     "Pilih untuk Jana"); kotak Jana #janaBox2 / info #janaTemplatInfo2 /
     tarikh #tarikhMulaAdmin2 / status #statusJanaAdmin2. */
  const salah = await panggil("listAll", { pin: "111111" });
  uji("Komersial mock: listAll PIN salah ditolak", salah.ok === false, JSON.stringify(salah));
  const betul = await panggil("listAll", { pin: "202020" });
  uji("Komersial mock: listAll PIN betul lulus (2 rekod, slipNama + adaSlip)", betul.ok === true && betul.senarai.length === 2 && betul.senarai.every((r) => r.adaSlip === true && !!r.slipNama), JSON.stringify(betul).slice(0, 160));
  const upSalah = await panggil("uploadHasil", { pin: "000000", id: id2026, splB64: "AA==", roxB64: "AA==" });
  uji("Komersial mock: uploadHasil PIN salah ditolak", upSalah.ok === false, JSON.stringify(upSalah));
  // Admin Jana untuk permohonan 2026 melalui DOM (butang Jana pada baris)
  const baris2026 = Array.from(document.querySelectorAll("#badanJadual tr")).find((tr) => /SK SELAMA 2026\.roz/.test(tr.textContent || ""));
  const btnJana2026 = baris2026 ? Array.from(baris2026.querySelectorAll("button")).find((b) => b.textContent === "Jana") : null;
  uji("Komersial (DOM): butang Jana (2026) wujud pada baris itu", !!btnJana2026);
  if (btnJana2026) btnJana2026.click();
  const jana2026Info = await tunggu(() => /sudah dihurai/.test(document.getElementById("janaTemplatInfo2").textContent || ""));
  uji("Komersial (DOM): klik Jana (2026) -> info hurai (18 guru, Mod A)", jana2026Info && /18 guru/.test(document.getElementById("janaTemplatInfo2").textContent || "") && /Mod jangkaan: A \(SK SELAMA, disahkan\)/.test(document.getElementById("janaTemplatInfo2").textContent || ""), (document.getElementById("janaTemplatInfo2").textContent || "").slice(0, 200));
  uji("Komersial (DOM): butang Jana AKTIF untuk 2026", document.getElementById("btnJanaAdmin2").disabled === false);
  document.getElementById("tarikhMulaAdmin2").value = "2026-12-07";
  document.getElementById("btnJanaAdmin2").click();
  const jana2026Siap = await tunggu(() => /Siap/.test(document.getElementById("statusJanaAdmin2").textContent || ""));
  uji("Komersial (DOM): Jana 2026 -> Siap", jana2026Siap, (document.getElementById("statusJanaAdmin2").textContent || "").slice(0, 200));
  const saya = await panggil("listSaya", { kod: "KBA1008" });
  const rekod2026 = saya.senarai.find((r) => r.id === id2026);
  uji("Komersial mock: permohonan 2026 status Siap + tarikh 2026-12-07 -> 2027-12-06", !!rekod2026 && rekod2026.status === "Siap" && rekod2026.tarikhMula === "2026-12-07" && rekod2026.tarikhAkhir === "2027-12-06", rekod2026 ? JSON.stringify(rekod2026) : "tiada");
  const muat = await panggil("ambilHasil", { id: id2026, kod: "KBA1008" });
  let aliranOk = false, aliranButir = "";
  if (muat.ok) {
    const splMuat = ARC1.b64KeBait(muat.splB64);
    const roxMuat = ARC1.b64KeBait(muat.roxB64);
    const namaRoxMuat = ARC1.namaRoxDariSpl(splMuat);
    // Cap masa dijana semasa admin tekan Jana (bukan cap masa seller) — bina
    // jangkaan dengan cap masa yang sama, dibaca dari nama dalam spl itu.
    const capMasaMuat = namaRoxMuat ? Number(namaRoxMuat.split("_")[0]) : 0;
    const jangka = ARC1.janaDariRoz(roz, new Date(2026, 11, 7), capMasaMuat);
    const bMuat = bezaBait(splMuat, splSeller);
    aliranOk = sha(splMuat) === sha(jangka.spl) && sha(roxMuat) === SHA_ROX_SELLER && !!namaRoxMuat;
    aliranButir = "beza-vs-ff42=" + JSON.stringify(bMuat.beza) + " (20 + digit cap masa dalam nama) namaRox=" + namaRoxMuat + " shaRox=" + sha(roxMuat).slice(0, 12);
    const zipPortal = ARC1.binaZip([{ nama: "main.spl", data: splMuat }, { nama: namaRoxMuat, data: roxMuat }]);
    fs.writeFileSync("/tmp/arc3/portal.zip", Buffer.from(zipPortal));
    let unzipPortalOk = false;
    try { unzipPortalOk = /No errors detected/.test(execFileSync("unzip", ["-t", "/tmp/arc3/portal.zip"], { encoding: "utf8" })); } catch (e) {}
    uji("Komersial mock: ZIP hasil guru (main.spl + .rox) unzip -t sah", unzipPortalOk);
  }
  uji("Komersial mock: guru ambil hasil — spl sama bait dengan janaan semula (cap masa sama), .rox sama bait seller, nama .rox dari spl", aliranOk, aliranButir);
  // Mock v2.0: tukarPin benar-benar tukar PIN (PIN lama ditolak, PIN baharu
  // diterima) — kemudian dipulihkan ke 202020 untuk ujian padam di bawah.
  const tukarKe = await panggil("tukarPin", { pin: "202020", pinBaru: "135791" });
  const lamaTolakMock = await panggil("listAll", { pin: "202020" });
  const baruOkMock = await panggil("listAll", { pin: "135791" });
  const tukarBalik = await panggil("tukarPin", { pin: "135791", pinBaru: "202020" });
  uji("Komersial mock: PIN yang dihantar admin sentiasa PIN sebenar 6 digit (bukan '1') + tukarPin tukar PIN mock (lama ditolak, baharu diterima, dipulihkan)", pinDiterima.length > 0 && pinDiterima.every((p) => p !== "1" && /^\d{6}$/.test(p)) && pinDiterima.includes("202020") && tukarKe.ok === true && lamaTolakMock.ok === false && baruOkMock.ok === true && tukarBalik.ok === true, JSON.stringify(pinDiterima));
  const padamSalah = await panggil("deleteSubmission", { pin: "123456", id: id2026 });
  uji("Komersial mock: padam PIN salah ditolak", padamSalah.ok === false);
  const padamBetul = await panggil("deleteSubmission", { pin: "202020", id: id2026 });
  const senaraiAkhir = await panggil("listAll", { pin: "202020" });
  uji("Komersial mock: padam PIN betul -> tinggal 1 rekod (Jun lama)", padamBetul.ok === true && senaraiAkhir.senarai.length === 1 && senaraiAkhir.senarai[0].id === idJunLama);

  /* §16 — Backend demo (localStorage) — v2.0: submit WAJIB ada slip */
  window.localStorage.clear();
  const demoSalah = await ARC1.demoBackend("listAll", { pin: "999999" });
  uji("Demo: listAll PIN salah ditolak", demoSalah.ok === false);
  const demoTanpaSlip = await ARC1.demoBackend("submit", { kod: "KEA5023", namaPendek: "SMK SUNGAI KOB", namaFail: "ujian.roz", rozB64: ARC1.baitKeB64(roz) });
  uji("Demo v2.0: submit tanpa slip DITOLAK", demoTanpaSlip.ok === false && /Slip/.test(demoTanpaSlip.ralat || ""), JSON.stringify(demoTanpaSlip));
  const demoHantar = await ARC1.demoBackend("submit", { kod: "KEA5023", namaPendek: "SMK SUNGAI KOB", namaFail: "ujian.roz", rozB64: ARC1.baitKeB64(roz), slipB64: slipB64Png, slipNama: "slip.png", slipMime: "image/png" });
  const demoBetul = await ARC1.demoBackend("listAll", { pin: "202020" });
  uji("Demo: hantar (dengan slip) + listAll PIN betul (1 rekod + adaSlip)", demoHantar.ok === true && demoBetul.ok === true && demoBetul.senarai.length === 1 && demoBetul.senarai[0].adaSlip === true && demoBetul.senarai[0].slipNama === "slip.png", JSON.stringify(demoBetul).slice(0, 160));

  /* §17 — Templat (sandaran sahaja): simpan + baca */
  window.localStorage.clear();
  const tiadaTmpl = await ARC1.templatBaca("KBA1008");
  uji("templatBaca sekolah tiada templat = null", tiadaTmpl === null);
  await ARC1.templatSimpan("KBA1008", ARC1.baitKeB64(spl));
  const adaTmpl = await ARC1.templatBaca("KBA1008");
  uji("templatSimpan + templatBaca: sama bait (SHA d0ecc4ad)", adaTmpl !== null && sha(ARC1.b64KeBait(adaTmpl)) === SHA_SPL);

  console.log("\n== Keputusan: " + LULUS + " lulus, " + GAGAL + " gagal ==");
  if (GAGAL > 0) { console.log("Gagal:"); gagalButir.forEach((g) => console.log("  - " + g)); }
  process.exit(GAGAL > 0 ? 1 : 0);
})().catch((e) => {
  console.error("UJIAN RANAP:", e && e.stack ? e.stack : e);
  process.exit(2);
});
