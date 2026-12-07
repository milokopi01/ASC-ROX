/* Ujian Penukar Relief aSc v2.0 — Komersial (SALINAN -v20 dari ujian-arc5-v13.cjs):
   DIR dihalakan ke kod v2.0; jangkaan versi v2.0/cache arc-relief-v2-0;
   mock backend ikut backend v2.0 (slip wajib, getSlip, tukarPin benar-benar
   tukar PIN — mock tidak digunakan oleh §7, tetapi diselaraskan supaya
   salinan ini tidak mengandungi semantik backend lapuk). Asal:
   ujian-arc5.cjs v1.2.2 — Laporan Ralat / Diagnostik (jsdom)
   JANGAN uji dengan URL live sebenar — mock sahaja.
   Jalankan DUA KALI: node _test/ujian-arc5-v20.cjs
   Keluar kod 0 = semua lulus; bukan 0 = ada gagal.
   NOTA: laporan TIDAK mengandungi kandungan bait fail — hanya nama, saiz,
   SHA-256, kiraan penanda dan nilai label. Ujian di sini sahkan perkara itu
   secara tidak langsung (panjang laporan < 6000 aksara untuk fail 402KB).
   Regresi penuh kekal dalam ujian-arc3.cjs (126/126) dan ujian-arc4.cjs
   (82/82) — jalankan berasingan; arc5 hanya buat spot-check regresi (§8). */
const fs = require("fs");
const crypto = require("crypto");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/dt-test-node/node_modules/jsdom");

const DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v2.0";
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const rozSkBuf = fs.readFileSync("/home/hatch/workspace/user/files/SK_SELAMA_2026.roz");
const rozJunBuf = fs.readFileSync("/home/hatch/workspace/user/files/SK_SELAMA_JUN_MASUK_7.40_rehat_20_kosong.roz");
const rozJitraBuf = fs.readFileSync("/home/hatch/workspace/user/files/JADUAL_WAKTU_FASA_10_EDISI_OGOS_SMK_JITRA_2026.roz");
const splSkBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-d0ecc4ad.spl");
const splSellerBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-ff42f50e.spl");
const SHA_SPL_SELLER = "ff42f50e40ef611e0c1bfdc50777a62824c4737854c2c01f7cf608abf558402e";
const SHA_ROZ_SK = "2579c548522689cd5889ad58049e3ed8b5a51d7a68252c2780330343b350df3c";

const sha = (b) => crypto.createHash("sha256").update(Buffer.from(b)).digest("hex");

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

/* ---------- mock backend v2.0 (salinan ujian-arc3-v20.cjs) ----------
   Submit WAJIB ada slip (mime disahkan, maks 5MB); listAll/listSaya
   pulangkan slipNama + adaSlip; aksi baharu getSlip (PIN wajib); ping
   pulangkan versi "v2.0"; tukarPin benar-benar tukar PIN mock.
   NOTA: kesilapan taip salinan lama dalam listSaya (tarikh: r.kod)
   dibetulkan ke tarikh: r.tarikh. */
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
// try/catch (arcTunjukWajah panggil scrollTo semasa muat). Mesej itu sahaja
// ditapis (bukan ralat app).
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

function failKeInput(inputEl, buf, nama) {
  const f = new window.File([new window.Uint8Array(buf)], nama);
  Object.defineProperty(inputEl, "files", { value: [f], configurable: true });
  inputEl.dispatchEvent(new window.Event("change"));
}
const keBait = (buf) => new window.Uint8Array(buf);
function tangkapRalat(fn) {
  try { fn(); return null; } catch (e) { return e; }
}

(async () => {
  console.log("== Ujian Penukar Relief aSc v2.0 — Komersial (salinan -v20 dari arc5-v13; Laporan Ralat / Diagnostik) ==");
  uji("ARC1.binaLaporanRalat wujud + versiApp/cacheApp betul", typeof ARC1.binaLaporanRalat === "function" && ARC1.versiApp === "2.0" && ARC1.cacheApp === "arc-relief-v2-0", String(ARC1.versiApp) + " / " + String(ARC1.cacheApp));

  /* ---------- §1: label tahun rosak "20XX" ---------- */
  const rozRosakBuf = Buffer.from(rozSkBuf);
  const j1167 = rozRosakBuf.indexOf("#1167");
  uji("§1 susun: penanda #1167 dijumpai dalam .roz SK", j1167 >= 0, "offset " + j1167);
  rozRosakBuf.write("20XX", j1167 + 6, 4, "ascii");
  const errRosak = tangkapRalat(() => ARC1.huraiRoz(keBait(rozRosakBuf)));
  uji("§1 huraiRoz tolak label rosak", errRosak && /tidak sah/.test(errRosak.message), errRosak ? errRosak.message : "tiada ralat");
  const lapRosak = ARC1.binaLaporanRalat({ namaFail: "SK_SELAMA_2026.roz", rozBait: keBait(rozRosakBuf), langkah: "hurai .roz", fungsi: "arcHuraiRoz", ralat: errRosak, dataSepara: null });
  uji("§1 laporan ada versi v2.0 + cache", lapRosak.includes("v2.0") && lapRosak.includes("arc-relief-v2-0"));
  uji("§1 laporan ada nama fail + saiz 402017 bait", lapRosak.includes("SK_SELAMA_2026.roz") && lapRosak.includes("402017 bait"));
  uji("§1 laporan ada SHA-256 betul (banding crypto Node)", lapRosak.includes(sha(rozRosakBuf)), "sha " + sha(rozRosakBuf).slice(0, 16));
  uji("§1 laporan ada label mentah \"20XX\"", lapRosak.includes('"20XX"'), lapRosak.split("\n").find((l) => l.indexOf("Label tahun") >= 0) || "tiada baris label");
  uji("§1 laporan ada mesej ralat penuh", lapRosak.includes(errRosak.message));
  uji("§1 laporan ada langkah + fungsi", lapRosak.includes("Langkah: hurai .roz") && lapRosak.includes("Fungsi: arcHuraiRoz"));
  uji("§1 laporan ada petunjuk tahun", /Label tahun "20XX" bukan format/.test(lapRosak), lapRosak.split("\n").filter((l) => l.indexOf("Label tahun") >= 0).join(" | "));
  uji("§1 laporan ada kiraan penanda betul (GURU; 18, #3375 25, #3956 17)", lapRosak.includes("GURU; (penanda guru lama): 18") && lapRosak.includes("#3375 (subjek): 25") && lapRosak.includes("#3956 (kelas): 17"));
  uji("§1 laporan ada nama sekolah mentah", lapRosak.includes("SEKOLAH KEBANGSAAN SELAMA (K)"));
  uji("§1 laporan ringkas (tiada kandungan bait fail)", lapRosak.length < 6000, "panjang " + lapRosak.length);

  /* ---------- §2: fail bukan .roz (100 bait sifar) ---------- */
  const sifarBuf = Buffer.alloc(100, 0);
  const errSifar = tangkapRalat(() => ARC1.huraiRoz(keBait(sifarBuf)));
  uji("§2 huraiRoz tolak 100 bait sifar", !!errSifar, errSifar ? errSifar.message : "tiada ralat");
  const lapSifar = ARC1.binaLaporanRalat({ namaFail: "bukan-roz.bin", rozBait: keBait(sifarBuf), langkah: "hurai .roz", fungsi: "arcHuraiRoz", ralat: errSifar, dataSepara: null });
  uji("§2 laporan kiraan penanda semua 0", lapSifar.includes("#1167 (tahun): 0") && lapSifar.includes("#1166 (sekolah): 0") && lapSifar.includes("GURU; (penanda guru lama): 0") && lapSifar.includes("#3956 (kelas): 0") && lapSifar.includes("#3375 (subjek): 0") && lapSifar.includes("CLASSTT (kelas): 0"));
  uji("§2 laporan petunjuk bukan .roz", /BUKAN fail \.roz/.test(lapSifar));
  uji("§2 laporan petunjuk fail terlalu kecil", /terlalu kecil \(100 bait\)/.test(lapSifar));
  uji("§2 laporan SHA-256 betul", lapSifar.includes(sha(sifarBuf)));

  /* ---------- §3: Jun 0 guru ---------- */
  const dataJun = ARC1.huraiRoz(keBait(rozJunBuf));
  uji("§3 Jun dihurai 0 guru", dataJun.guru.length === 0, "guru " + dataJun.guru.length);
  const errJun = tangkapRalat(() => ARC1.semakAdaGuru(dataJun));
  uji("§3 semakAdaGuru lempar TIADA_GURU", !!errJun && errJun.arcKod === "TIADA_GURU", errJun ? (errJun.arcKod + " / " + errJun.message.slice(0, 40)) : "tiada ralat");
  const lapJun = ARC1.binaLaporanRalat({ namaFail: "SK_SELAMA_JUN_MASUK_7.40_rehat_20_kosong.roz", rozBait: keBait(rozJunBuf), langkah: "hurai .roz", fungsi: "arcSemakAdaGuru", ralat: errJun, dataSepara: dataJun });
  uji("§3 laporan kira guru 0", lapJun.includes("Guru: 0"), lapJun.split("\n").find((l) => l.indexOf("Guru:") === 0) || "tiada");
  uji("§3 laporan petunjuk 0 guru", /tiada guru \(0 guru dihurai\)/.test(lapJun));
  uji("§3 laporan mesej ralat penuh (damaged)", lapJun.includes("substitution data were damaged"));

  /* ---------- §4: SHA + versi untuk fail sah ---------- */
  const lapSk = ARC1.binaLaporanRalat({ namaFail: "SK_SELAMA_2026.roz", rozBait: keBait(rozSkBuf), langkah: "hurai .roz", fungsi: "arcHuraiRoz", ralat: new Error("ralat ujian"), dataSepara: ARC1.huraiRoz(keBait(rozSkBuf)) });
  uji("§4 laporan SK SHA-256 = crypto Node (roz asal)", lapSk.includes(SHA_ROZ_SK), "jangka " + SHA_ROZ_SK.slice(0, 16));
  uji("§4 laporan SK kiraan hurai 18/25/17/11", lapSk.includes("Guru: 18") && lapSk.includes("Subjek: 25") && lapSk.includes("Kelas: 17") && lapSk.includes("Bilik: 11"));
  uji("§4 laporan SK GURU <TEKS>; = 0 (format lama)", lapSk.includes("GURU <TEKS>; (penanda guru + nama pendek): 0"));
  const dataJitra = ARC1.huraiRoz(keBait(rozJitraBuf));
  const lapJitra = ARC1.binaLaporanRalat({ namaFail: "JADUAL_WAKTU_FASA_10_EDISI_OGOS_SMK_JITRA_2026.roz", rozBait: keBait(rozJitraBuf), langkah: "hurai .roz", fungsi: "arcHuraiRoz", ralat: new Error("ralat ujian"), dataSepara: dataJitra });
  uji("§4 laporan Jitra GURU <TEKS>; = 81 contoh SMKJ", lapJitra.includes("GURU <TEKS>; (penanda guru + nama pendek): 81") && lapJitra.includes('"SMKJ"'));
  uji("§4 laporan Jitra label sesi mentah", lapJitra.includes('"2026/2027"'));

  /* ---------- §5: laporan main.spl ---------- */
  const semakSifar = ARC1.sahkanSpl(keBait(sifarBuf));
  uji("§5 sahkanSpl tolak 100 bait sifar", semakSifar && semakSifar.ok === false, semakSifar ? semakSifar.sebab : "tiada");
  const lapSplSifar = ARC1.binaLaporanRalat({ namaFail: "main.spl", splBait: keBait(sifarBuf), langkah: "sahkan main.spl", fungsi: "arcSahkanSpl", ralat: new Error(semakSifar.sebab) });
  uji("§5 laporan spl sifar: saiz + kepala 0/0 + tarikh 0/0/0", lapSplSifar.includes("Fail main.spl: 100 bait") && lapSplSifar.includes("Kepala main.spl: 0 / 0") && lapSplSifar.includes("Tarikh dalam main.spl: 0/0/0"));
  uji("§5 laporan spl sifar: petunjuk kepala bukan 149/365", /Kepala main\.spl bukan 149\/365/.test(lapSplSifar));
  const kecilBuf = Buffer.alloc(10, 0);
  const lapSplKecil = ARC1.binaLaporanRalat({ namaFail: "main.spl", splBait: keBait(kecilBuf), langkah: "sahkan main.spl", fungsi: "arcSahkanSpl", ralat: new Error("Fail terlalu kecil untuk menjadi main.spl (kurang 36 bait).") });
  uji("§5 laporan spl 10 bait: kepala tidak dapat dibaca", lapSplKecil.includes("tidak dapat dibaca (fail kurang 36 bait)"));
  uji("§5 laporan spl 10 bait: petunjuk terlalu kecil", /terlalu kecil \(kurang 36 bait\)/.test(lapSplKecil));
  const lapSplSk = ARC1.binaLaporanRalat({ namaFail: "main-d0ecc4ad.spl", splBait: keBait(splSkBuf), langkah: "tampal tarikh pada main.spl", fungsi: "arcTampalTarikhSpl", ralat: new Error("ralat ujian") });
  uji("§5 laporan spl SK: kepala 149/365 + tarikh 1/12/2026", lapSplSk.includes("Kepala main.spl: 149 / 365") && lapSplSk.includes("Tarikh dalam main.spl: 1/12/2026"));

  /* ---------- §6: laporan fail tiada ---------- */
  const lapTiada = ARC1.binaLaporanRalat({ namaFail: "tiada", rozBait: null, langkah: "jana main.spl + .rox dari .roz", fungsi: "arcJanaDariRoz", ralat: new Error("Muat naik fail .roz dahulu.") });
  uji("§6 laporan fail tiada", lapTiada.includes("Fail: tiada") && lapTiada.includes("Muat naik fail .roz dahulu."));
  uji("§6 laporan fail tiada ada petunjuk pilih fail", /Tiada fail dibaca/.test(lapTiada));

  /* ---------- §7: DOM — ralat melalui UI Alatan Admin (tabRoz) ---------- */
  let teksSalin = null;
  Object.defineProperty(window.navigator, "clipboard", { value: { writeText: async (t) => { teksSalin = t; } }, configurable: true });
  let blobDiambil = null;
  window.URL.createObjectURL = (blob) => { blobDiambil = blob; return "blob:mock"; };
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {};
  failKeInput(document.getElementById("failRozUtama"), rozRosakBuf, "SK_SELAMA_2026.roz");
  const adaDetails = await tunggu(() => document.querySelector("#amaranRoz details.laporan-ralat") !== null);
  uji("§7 DOM: <details> laporan muncul selepas fail rosak", adaDetails);
  const det = document.querySelector("#amaranRoz details.laporan-ralat");
  uji("§7 DOM: summary 'Lihat Laporan Ralat'", !!det && det.querySelector("summary") && det.querySelector("summary").textContent.indexOf("Lihat Laporan Ralat") >= 0);
  const pre = det ? det.querySelector("pre.laporan-ralat-teks") : null;
  uji("§7 DOM: <pre> ada label mentah 20XX", !!pre && pre.textContent.includes('"20XX"'), pre ? pre.textContent.slice(0, 60) : "tiada pre");
  const btnSalin = det ? det.querySelector("[data-arc-salin-laporan]") : null;
  const btnMuat = det ? det.querySelector("[data-arc-muat-laporan]") : null;
  uji("§7 DOM: kedua-dua butang wujud", !!btnSalin && !!btnMuat);
  if (btnSalin) btnSalin.click();
  const salinOk = await tunggu(() => teksSalin && teksSalin.indexOf("LAPORAN RALAT") >= 0);
  uji("§7 DOM: butang salin panggil clipboard", salinOk, teksSalin ? teksSalin.slice(0, 40) : "clipboard tidak dipanggil");
  uji("§7 DOM: teks disalin ada label 20XX", !!teksSalin && teksSalin.includes('"20XX"'));
  if (btnMuat) btnMuat.click();
  await tidur(50);
  uji("§7 DOM: butang muat turun panggil createObjectURL", !!blobDiambil && blobDiambil.size > 0, blobDiambil ? ("saiz blob " + blobDiambil.size) : "tiada blob");
  if (blobDiambil) {
    const teksBlob = await blobDiambil.text();
    uji("§7 DOM: kandungan blob = laporan (20XX)", teksBlob.includes("LAPORAN RALAT") && teksBlob.includes('"20XX"'));
  } else uji("§7 DOM: kandungan blob = laporan (20XX)", false, "tiada blob");

  /* DOM — klik Jana tanpa fail: laporan "fail: tiada" */
  const btnJana = document.getElementById("btnJanaRoz");
  btnJana.disabled = false;
  btnJana.click();
  const adaTiada = await tunggu(() => {
    const d2 = document.querySelector("#buktiRoz details.laporan-ralat");
    return d2 && d2.querySelector("pre") && d2.querySelector("pre").textContent.indexOf("Fail: tiada") >= 0;
  });
  uji("§7 DOM: Jana tanpa fail → laporan 'fail: tiada'", adaTiada);

  /* ---------- §8: spot-check regresi ---------- */
  const j1 = ARC1.janaDariRoz(keBait(rozSkBuf), new Date(2026, 11, 1), ARC1.capMasaSeller);
  uji("§8 regresi: SK SELAMA 1/12/2026 SAMA BAIK ff42 (SHA)", sha(j1.spl) === SHA_SPL_SELLER, sha(j1.spl).slice(0, 16));
  const errJunJana = tangkapRalat(() => ARC1.janaDariRoz(keBait(rozJunBuf), new Date(2026, 11, 7), 1796611097));
  uji("§8 regresi: janaDariRoz Jun LEMPAR TIADA_GURU (masih disekat)", !!errJunJana && errJunJana.arcKod === "TIADA_GURU");
  uji("§8 regresi: Jitra hurai 81/42/34/35", dataJitra.guru.length === 81 && dataJitra.subjek.length === 42 && dataJitra.kelas.length === 34 && dataJitra.bilik.length === 35, dataJitra.guru.length + "/" + dataJitra.subjek.length + "/" + dataJitra.kelas.length + "/" + dataJitra.bilik.length);
  uji("§8 tiada ralat jsdom sepanjang ujian", ralatJsdom.length === 0, ralatJsdom.slice(0, 2).join(" | "));

  console.log("\n== Keputusan: " + LULUS + " lulus, " + GAGAL + " gagal ==");
  if (GAGAL) { console.log("GAGAL: " + gagalButir.join(" | ")); process.exit(1); }
})();
