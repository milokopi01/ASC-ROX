/* Ujian Penukar Relief aSc v2.0 — Komersial (SALINAN -v20 dari ujian-arc4-v13.cjs):
   DIR dihalakan ke kod v2.0; jangkaan versi v2.0/cache arc-relief-v2-0;
   Code.gs v2.0 disemak kandungannya (tulis semula penuh — BUKAN banding
   dengan v1.2.2); mock backend ikut backend v2.0 (slip wajib, getSlip,
   tukarPin benar-benar tukar PIN); DOM Portal lama (§7) ditulis semula ke
   aliran komersial (wajah pembeli + wajah admin). Asal: ujian-arc4.cjs
   v1.2.1 — SMK Jitra / tahun sesi / tanpa-0x02 (jsdom)
   JANGAN uji dengan URL live sebenar — mock sahaja.
   Jalankan DUA KALI: node _test/ujian-arc4-v20.cjs
   Keluar kod 0 = semua lulus; bukan 0 = ada gagal.
   FAKTA SUMBER (disahkan bait demi bait, Python bebas):
   - .roz Jitra: SEKOLAH MENENGAH KEBANGSAAN JITRA, label #1167 "2026/2027",
     penanda "GURU SMKJ;" x81, "3|KELAS SMKJ;" x35, #3375 x42, #3956 x34.
   - Rekod varian Jitra (guru/bilik/sebahagian subjek) TIADA bait 0x02 sebelum
     bait panjang nama — arcCariPasangan (pas 1) gagal (guru 15/81) atau
     tersalah ambil pasangan rekod JIRAN dalam 400 bait (2 subjek, 3 bilik,
     1 guru pendua MUAZ). Imbasan tanpa-0x02 (semakan ketat) betul untuk
     SEMUA rekod ketiga-tiga fail (SK SELAMA 18/25/11, Jun 25/11, Jitra
     81/42/35).
   - PERHIMPUNAN wujud 2x sebagai subjek dalam .roz Jitra sendiri (fakta
     sumber, bukan pepijat hurai); guru ke-81 bernama "MRY"/"MRY" (juga
     fakta sumber — rekod sah dengan nama penuh = nama pendek = "MRY").
   - Regresi penuh v1.2 kekal dalam ujian-arc3.cjs (126/126) — jalankan
     berasingan; arc4 hanya buat spot-check regresi (§9). */
const fs = require("fs");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/dt-test-node/node_modules/jsdom");

const DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v2.0";
// v2.0: DIR12 (rujukan v1.2.2) DIBUANG — Code.gs v2.0 tulis semula penuh, tidak lagi dibanding dengan v1.2.2.
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const rozJitraBuf = fs.readFileSync("/home/hatch/workspace/user/files/JADUAL_WAKTU_FASA_10_EDISI_OGOS_SMK_JITRA_2026.roz");
const rozSkBuf = fs.readFileSync("/home/hatch/workspace/user/files/SK_SELAMA_2026.roz");
const rozJunBuf = fs.readFileSync("/home/hatch/workspace/user/files/SK_SELAMA_JUN_MASUK_7.40_rehat_20_kosong.roz");
const splSkBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-d0ecc4ad.spl");
const splSellerBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-ff42f50e.spl");
const SHA_SPL_SELLER = "ff42f50e40ef611e0c1bfdc50777a62824c4737854c2c01f7cf608abf558402e";
const SHA_SPL = "d0ecc4ad1f0a7d6fd13719eabe7f0bdfc601e87f157f3a1beba8a2a1a262e33f";
const SHA_ZIP_V10 = "5da24a106ee574ebb78cad320a4490d8be8d25d5a6dd7fe9d7993b75bfd5922d";
const SHA_ZIP_V11 = "7c223f42e56b94196825c10a5760470180cab9decebf2b6c623c12c0bd49002b";
const SHA_ZIP_V12 = "e6ad2ce801e6d52f68129df7901f480f86e80b6eebfac4c4a6995c23cfdf5be6";
const SHA_ZIP_V413 = "38b4f566c3344d95b88a9ad83ac004bb41fa6e005abf517290ea0ed7737c86a3";
// Slip olok-olok v2.0: PNG mini (bait kepala PNG + isi rawak kecil).
const slipPngBuf = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("SLIP-BAYARAN-OLOK-OLOK")]);
const slipB64Png = slipPngBuf.toString("base64");
const CAP_JITRA = 1796650000;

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

/* ---------- mock backend v2.0 (salinan ujian-arc3-v20.cjs) ----------
   Submit WAJIB ada slip (mime disahkan, maks 5MB); listAll/listSaya
   pulangkan slipNama + adaSlip; aksi baharu getSlip (PIN wajib); ping
   pulangkan versi "v2.0"; tukarPin benar-benar tukar PIN mock. */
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

function failKeInput(inputEl, buf, nama, jenis) {
  const f = new window.File([new window.Uint8Array(buf)], nama, jenis ? { type: jenis } : {});
  Object.defineProperty(inputEl, "files", { value: [f], configurable: true });
  inputEl.dispatchEvent(new window.Event("change"));
}

/* Hurai blok TEST dalam main.spl (umum — sebarang bilangan guru):
   -> {kiraGuru, namaRox, blok:[{nama, bukanSifarGrid}], offAkhir, namaRoz} */
function huraiSpl(splBait) {
  const dv = new window.DataView(splBait.buffer, splBait.byteOffset, splBait.byteLength);
  const teks = (off, n) => String.fromCharCode.apply(null, splBait.subarray(off, off + n));
  const buf = Buffer.from(splBait);
  const t = buf.indexOf(Buffer.from([0x04, 0x54, 0x45, 0x53, 0x54])); // \x04TEST
  if (t < 0) throw new Error("TEST tidak dijumpai dalam main.spl");
  let off = t + 1 + 4;
  const nRox = splBait[off];
  const namaRox = teks(off + 1, nRox);
  off += 1 + nRox;
  off += 12;
  const minus1 = dv.getInt32(off, true); off += 4;
  const kiraGuru = dv.getInt32(off, true); off += 4;
  const sifar0 = dv.getInt32(off, true); off += 4;
  const blok = [];
  for (let idx = 0; idx < kiraGuru; idx++) {
    const n = splBait[off];
    const nama = teks(off + 1, n);
    off += 1 + n + 8;
    const pan = (idx === kiraGuru - 1) ? 1280 : 1284;
    let bukanSifar = 0;
    for (let k = 0; k < pan; k++) if (splBait[off + k] !== 0) bukanSifar++;
    blok.push({ nama, bukanSifar });
    off += pan;
  }
  const nRoz = splBait[off];
  const namaRoz = teks(off + 1, nRoz);
  off += 1 + nRoz;
  return { kiraGuru, namaRox, blok, offAkhir: off, namaRoz, minus1, sifar0 };
}

/* Hurai penuh jadual nama main.spl + kenal pasti slot ID 8-bait (rawak bagi
   nama baharu — v1.2 Mod B). -> {guru, subjek, kelas, bilik, idOffset:Set}
   Susun atur jadual (arcBinaSpl): guru [len][nama][i32 1][len][pendek][i32 1]
   [6 sifar][ID 8][0]; subjek [len][nama][i32 1][len][pendek][ID 8]; kelas &
   bilik [len][nama][len][pendek][ID 8]. Blok guru (selepas TEST) TIADA ID. */
function bukaSplPenuh(splBait, namaGuruPertama) {
  const dv = new window.DataView(splBait.buffer, splBait.byteOffset, splBait.byteLength);
  const teks = (off, n) => String.fromCharCode.apply(null, splBait.subarray(off, off + n));
  const buf = Buffer.from(splBait);
  const pNama = buf.indexOf(namaGuruPertama);
  if (pNama < 0) throw new Error("nama guru pertama tidak dijumpai dalam main.spl");
  let off = pNama - 1 - 4; // bait panjang nama - 4 = int32 kiraan guru
  const idOffset = new Set();
  const bacaJadual = (jenis) => {
    const kira = dv.getInt32(off, true); off += 4;
    const senarai = [];
    for (let i = 0; i < kira; i++) {
      const n1 = splBait[off]; const nama = teks(off + 1, n1); off += 1 + n1;
      if (jenis === "guru") {
        off += 4;
        const n2 = splBait[off]; const pendek = teks(off + 1, n2); off += 1 + n2;
        off += 4; off += 6;
        for (let k = 0; k < 8; k++) idOffset.add(off + k);
        off += 8; off += 1;
        senarai.push({ nama, pendek });
      } else if (jenis === "subjek") {
        off += 4;
        const n2 = splBait[off]; const pendek = teks(off + 1, n2); off += 1 + n2;
        for (let k = 0; k < 8; k++) idOffset.add(off + k);
        off += 8;
        senarai.push({ nama, pendek });
      } else {
        const n2 = splBait[off]; const pendek = teks(off + 1, n2); off += 1 + n2;
        for (let k = 0; k < 8; k++) idOffset.add(off + k);
        off += 8;
        senarai.push({ nama, pendek });
      }
    }
    return senarai;
  };
  const guru = bacaJadual("guru");
  const subjek = bacaJadual("subjek");
  const kelas = bacaJadual("kelas");
  const bilik = bacaJadual("bilik");
  return { guru, subjek, kelas, bilik, idOffset };
}
/* Banding dua main.spl dari segi STRUKTUR: sama bait selepas slot ID 8-bait
   disifarkan (ID rawak bagi nama baharu — dua janaan cap sama pun berbeza
   SHA). Kembalikan {sama, beza} — beza = offset berbeza selepas topeng. */
function samaStrukturSpl(a, b, namaGuruPertama) {
  if (a.length !== b.length) return { sama: false, beza: ["panjang " + a.length + " vs " + b.length] };
  const pa = bukaSplPenuh(a, namaGuruPertama);
  const pb = bukaSplPenuh(b, namaGuruPertama);
  const senaraiSama = JSON.stringify([pa.guru, pa.subjek, pa.kelas, pa.bilik]) === JSON.stringify([pb.guru, pb.subjek, pb.kelas, pb.bilik]);
  if (!senaraiSama) return { sama: false, beza: ["jadual nama berbeza"] };
  const beza = [];
  for (let i = 0; i < a.length; i++) {
    if (pa.idOffset.has(i)) continue;
    if (a[i] !== b[i]) beza.push(i);
  }
  return { sama: beza.length === 0, beza: beza.slice(0, 10), jumlahBeza: beza.length };
}

(async () => {
  console.log("== Ujian Penukar Relief aSc v2.0 — Komersial (salinan -v20 dari arc4-v13; SMK Jitra / tahun sesi / tanpa-0x02) ==");
  const keBaitJsdom = (buf) => new window.Uint8Array(buf);
  const rozJitra = keBaitJsdom(rozJitraBuf);
  const rozSk = keBaitJsdom(rozSkBuf);
  const rozJun = keBaitJsdom(rozJunBuf);

  /* §0 — Muat + versi v1.2.1 */
  uji("ARC1 dimuat (tiada ralat jsdom)", !!ARC1 && ralatJsdom.length === 0, ralatJsdom.join(" | ").slice(0, 300));
  uji("cariPasanganTanpa02 dieksport (v1.2.1, kekal dalam v1.3)", typeof ARC1.cariPasanganTanpa02 === "function" && typeof ARC1.cariPasangan === "function");
  uji("tajuk v2.0 Komersial", /<title>Penukar Relief aSc \(v2\.0\) — Komersial<\/title>/.test(html));
  uji("sw.js cache baharu arc-relief-v2-0", fs.readFileSync(DIR + "/sw.js", "utf8").includes("arc-relief-v2-0"));
  // v2.0: Code.gs tulis semula PENUH — semak kandungannya terus.
  uji("Code.gs v2.0: tab 'admin key' + getSlip + SLIP_ID/SLIP_NAMA + Slip-Bayaran + had slip 5MB + ping v2.0",
    (() => { const gs = fs.readFileSync(DIR + "/Code.gs", "utf8"); return gs.includes("admin key") && gs.includes("getSlip") && gs.includes("SLIP_ID") && gs.includes("SLIP_NAMA") && gs.includes("Slip-Bayaran") && gs.includes("HAD_SLIP_BAIT") && gs.includes("versi: 'v2.0'"); })());
  uji("index.html baris 5 = skrip WEB_APP_URL tepat", /^<script>const WEB_APP_URL = "https:\/\/script\.google\.com\/macros\/s\/AKfycbzQGUgw2JRBFlp3Ftq05KYbP2fv2tPqsFnioLc3TGKyPTmAT2ZocZhr4TBLixZFcTsb\/exec";/.test(html.split("\n")[4]), html.split("\n")[4].slice(0, 100));
  uji("tiada kod app lama v4.x (ste_)", !/ste_admin|ste_pin|DigitalTimetable|ste-v4/.test(html));
  uji("zip v1.2 tidak berubah (SHA e6ad2ce8…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.2-Roz-Sahaja.zip")) === SHA_ZIP_V12);
  uji("zip v1.0 tidak berubah (SHA 5da24a10…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.0-Baru.zip")) === SHA_ZIP_V10);
  uji("zip v1.1 tidak berubah (SHA 7c223f42…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.1-Tukar-Tarikh-Sahaja.zip")) === SHA_ZIP_V11);
  uji("zip v4.13 tidak berubah (SHA 38b4f566…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/School-Timetable-Extension-v4.13-URL-Siap.zip")) === SHA_ZIP_V413);

  /* §1 — Hurai Jitra */
  const data = ARC1.huraiRoz(rozJitra);
  uji("hurai Jitra: sekolah SEKOLAH MENENGAH KEBANGSAAN JITRA", data.sekolah === "SEKOLAH MENENGAH KEBANGSAAN JITRA", data.sekolah);
  uji("hurai Jitra: tahun 2026 + tahunLabel 2026/2027 + namaPendek SMKJ", data.tahun === "2026" && data.tahunLabel === "2026/2027" && data.namaPendek === "SMKJ", [data.tahun, data.tahunLabel, data.namaPendek].join(" / "));
  uji("hurai Jitra: 81 guru / 42 subjek / 34 kelas / 35 bilik", data.guru.length === 81 && data.subjek.length === 42 && data.kelas.length === 34 && data.bilik.length === 35, [data.guru.length, data.subjek.length, data.kelas.length, data.bilik.length].join("/"));
  uji("hurai Jitra: 81 nama guru unik", new Set(data.guru.map((g) => g.nama)).size === 81);
  uji("hurai Jitra: 35 nama bilik unik", new Set(data.bilik.map((g) => g.nama)).size === 35);
  uji("hurai Jitra: guru pertama NOR ZAMZILA BINTI AHMAD @ IBRAHIM / NZA", data.guru[0].nama === "NOR ZAMZILA BINTI AHMAD @ IBRAHIM" && data.guru[0].pendek === "NZA", JSON.stringify(data.guru[0]));
  uji("hurai Jitra: guru ke-81 MRY / MRY (fakta sumber — rekod sah)", data.guru[80].nama === "MRY" && data.guru[80].pendek === "MRY", JSON.stringify(data.guru[80]));
  uji("hurai Jitra: subjek BACAAN YASSIN + PERHIMPUNAN hadir", data.subjek.some((s) => s.nama === "BACAAN YASSIN" && s.pendek === "YASSIN") && data.subjek.some((s) => s.nama === "PERHIMPUNAN" && s.pendek === "PER"));
  uji("hurai Jitra: PERHIMPUNAN 2x (fakta sumber .roz, bukan pepijat hurai)", data.subjek.filter((s) => s.nama === "PERHIMPUNAN").length === 2, "kira=" + data.subjek.filter((s) => s.nama === "PERHIMPUNAN").length);
  uji("hurai Jitra: SOLAT tepat 1x (bukan pendua salah)", data.subjek.filter((s) => s.nama === "SOLAT").length === 1, "kira=" + data.subjek.filter((s) => s.nama === "SOLAT").length);
  uji("hurai Jitra: bilik MAKMAL FIRUS 1/MF1, MF5, MF6 hadir", data.bilik.some((b) => b.nama === "MAKMAL FIRUS 1" && b.pendek === "MF1") && data.bilik.some((b) => b.nama === "MAKMAL FIRUS 5") && data.bilik.some((b) => b.nama === "MAKMAL FIRUS 6"));
  uji("hurai Jitra: kelas pertama 1 OPAL / 1 OP, terakhir 8A2", data.kelas[0].nama === "1 OPAL" && data.kelas[0].pendek === "1 OP" && data.kelas[33].nama === "8A2", JSON.stringify(data.kelas[0]) + " / " + JSON.stringify(data.kelas[33]));

  /* §2 — Tahun sesi */
  const rozSengkang = keBaitJsdom(Buffer.from(rozJitraBuf.toString("latin1").replace("2026/2027", "2026-2027"), "latin1"));
  const dataSengkang = ARC1.huraiRoz(rozSengkang);
  uji("tahun sesi sengkang 2026-2027 diterima (tahun 2026)", dataSengkang.tahun === "2026" && dataSengkang.tahunLabel === "2026-2027" && dataSengkang.namaPendek === "SMKJ", [dataSengkang.tahun, dataSengkang.tahunLabel].join(" / "));
  const rozPalsu = (label) => {
    const b = Buffer.concat([Buffer.from("#1167"), Buffer.from([label.length]), Buffer.from(label), Buffer.from("#1166"), Buffer.from([4]), Buffer.from("SK X")]);
    return keBaitJsdom(b);
  };
  let tolak202X = false;
  try { ARC1.huraiRoz(rozPalsu("202X")); } catch (e) { tolak202X = /Tahun dalam fail \.roz tidak sah/.test(e.message); }
  uji("tahun label 202X ditolak", tolak202X);
  let tolakPendek = false;
  try { ARC1.huraiRoz(rozPalsu("2026/27")); } catch (e) { tolakPendek = /Tahun dalam fail \.roz tidak sah/.test(e.message); }
  uji("tahun label 2026/27 (tidak lengkap) ditolak", tolakPendek);
  const infoJitra = ARC1.bacaInfoRoz(rozJitra);
  uji("bacaInfoRoz Jitra: sekolah/tahun/tahunLabel/namaPendek", infoJitra.sekolah === "SEKOLAH MENENGAH KEBANGSAAN JITRA" && infoJitra.tahun === "2026" && infoJitra.tahunLabel === "2026/2027" && infoJitra.namaPendek === "SMKJ", JSON.stringify(infoJitra));

  /* §3 — Imbasan tanpa-0x02 (unit) */
  const cariSemuaJs = (bait, teks) => {
    const corak = [];
    for (let i = 0; i < teks.length; i++) corak.push(teks.charCodeAt(i));
    const out = [];
    for (let i = 0; i + corak.length <= bait.length; i++) {
      let sama = true;
      for (let k = 0; k < corak.length; k++) if (bait[i + k] !== corak[k]) { sama = false; break; }
      if (sama) out.push(i);
    }
    return out;
  };
  const jGuruJitra = cariSemuaJs(rozJitra, "GURU SMKJ;")[0];
  let mulaGuru = jGuruJitra + 10;
  uji("tanpa-0x02 guru Jitra pertama = NOR ZAMZILA / NZA", (() => { const r = ARC1.cariPasanganTanpa02(rozJitra, mulaGuru); return r && r.nama === "NOR ZAMZILA BINTI AHMAD @ IBRAHIM" && r.pendek === "NZA"; })());
  uji("pas-1 guru Jitra pertama = null (tiada 0x02 — bukti varian)", ARC1.cariPasangan(rozJitra, mulaGuru) === null);
  const jBilikJitra = cariSemuaJs(rozJitra, "3|KELAS SMKJ;")[0];
  const mulaBilik = jBilikJitra + 2 + 11;
  uji("tanpa-0x02 bilik Jitra pertama = MAKMAL FIRUS 1 / MF1", (() => { const r = ARC1.cariPasanganTanpa02(rozJitra, mulaBilik); return r && r.nama === "MAKMAL FIRUS 1" && r.pendek === "MF1"; })());
  uji("pas-1 bilik Jitra pertama = MAKMAL FIRUS 2 (SALAH — pasangan jiran)", (() => { const r = ARC1.cariPasangan(rozJitra, mulaBilik); return r && r.nama === "MAKMAL FIRUS 2"; })(), (() => { const r = ARC1.cariPasangan(rozJitra, mulaBilik); return r ? r.nama : "null"; })());
  const jSubjekYassin = cariSemuaJs(rozJitra, "BACAAN YASSIN")[0];
  const j3375Yassin = (() => { const semua = cariSemuaJs(rozJitra, "#3375"); let terbaik = semua[0]; for (const j of semua) if (j < jSubjekYassin && j > terbaik) terbaik = j; return terbaik; })();
  uji("tanpa-0x02 subjek BACAAN YASSIN betul", (() => { const r = ARC1.cariPasanganTanpa02(rozJitra, j3375Yassin + 5); return r && r.nama === "BACAAN YASSIN" && r.pendek === "YASSIN"; })());
  uji("pas-1 subjek BACAAN YASSIN = SOLAT (SALAH — subjek berikutnya)", (() => { const r = ARC1.cariPasangan(rozJitra, j3375Yassin + 5); return r && r.nama === "SOLAT"; })(), (() => { const r = ARC1.cariPasangan(rozJitra, j3375Yassin + 5); return r ? r.nama : "null"; })());
  const jGuruSk = cariSemuaJs(rozSk, "GURU;")[0];
  uji("SK SELAMA guru pertama: tanpa-0x02 == pas-1 (SITI NOR / IZZAH)", (() => { const a = ARC1.cariPasanganTanpa02(rozSk, jGuruSk + 5); const b = ARC1.cariPasangan(rozSk, jGuruSk + 5); return a && b && a.nama === b.nama && a.pendek === b.pendek && a.nama === "SITI NOR 'IZZAH BINTI ZAKARIAH"; })());
  const jSubjekPjdk = cariSemuaJs(rozSk, "PENDIDIKAN JASMANI DAN KESIHATAN")[0];
  const j3375Pjdk = (() => { const semua = cariSemuaJs(rozSk, "#3375"); let terbaik = semua[0]; for (const j of semua) if (j < jSubjekPjdk && j > terbaik) terbaik = j; return terbaik; })();
  uji("SK SELAMA subjek 32 aksara: tanpa-0x02 == pas-1 (PJDK)", (() => { const a = ARC1.cariPasanganTanpa02(rozSk, j3375Pjdk + 5); const b = ARC1.cariPasangan(rozSk, j3375Pjdk + 5); return a && b && a.nama === b.nama && a.pendek === b.pendek && a.nama === "PENDIDIKAN JASMANI DAN KESIHATAN" && a.pendek === "PENDIDIKAN JASMANI DAN KESIHATAN"; })());
  const jBilikSk = cariSemuaJs(rozSk, "3|")[0];
  const kKelasSk = (() => { const semua = cariSemuaJs(rozSk, "KELAS;"); return semua.find((x) => x > jBilikSk && x < jBilikSk + 60); })();
  uji("SK SELAMA bilik pertama: tanpa-0x02 == pas-1 (PEMULIHAN / PULIH)", (() => { const a = ARC1.cariPasanganTanpa02(rozSk, kKelasSk + 6); const b = ARC1.cariPasangan(rozSk, kKelasSk + 6); return a && b && a.nama === b.nama && a.pendek === b.pendek && a.nama === "PEMULIHAN"; })());

  /* §4 — Jana Jitra 7/12/2026 (cap masa tetap) */
  const jJitra = ARC1.janaDariRoz(rozJitra, new Date(2026, 11, 7), CAP_JITRA);
  const namaRoxJangka = CAP_JITRA + "_" + data.namaPendek + " 2026.rox";
  const namaRozJangka = data.namaPendek + " 2026.roz";
  uji("jana Jitra: Mod B", jJitra.mod === "B", jJitra.mod);
  uji("jana Jitra: nama .rox/ .roz guna SMKJ (bukan SEKOLAH)", jJitra.namaRox === namaRoxJangka && jJitra.namaRoz === namaRozJangka, jJitra.namaRox + " / " + jJitra.namaRoz);
  uji("jana Jitra: header 149/365/6", (() => { const dv = new window.DataView(jJitra.spl.buffer, jJitra.spl.byteOffset, jJitra.spl.byteLength); return dv.getInt32(0, true) === 149 && dv.getInt32(4, true) === 365 && dv.getInt32(8, true) === 6; })());
  uji("jana Jitra: tarikh @20/24/28 = 7/12/2026", ARC1.bacaTarikhSpl(jJitra.spl).hari === 7 && ARC1.bacaTarikhSpl(jJitra.spl).bulan === 12 && ARC1.bacaTarikhSpl(jJitra.spl).tahun === 2026, JSON.stringify(ARC1.bacaTarikhSpl(jJitra.spl)));
  uji("jana Jitra: tarikh akhir = 6/12/2027 (mula+364)", (() => { const t = ARC1.tarikhAkhir(new Date(2026, 11, 7)); return t.getFullYear() === 2027 && t.getMonth() === 11 && t.getDate() === 6; })());
  const hSpl = huraiSpl(jJitra.spl);
  uji("jana Jitra: kiraan guru dalam main.spl = 81", hSpl.kiraGuru === 81, "kira=" + hSpl.kiraGuru);
  uji("jana Jitra: TEST + nama .rox sepadan (namaRoxDariSpl)", hSpl.namaRox === jJitra.namaRox && ARC1.namaRoxDariSpl(jJitra.spl) === jJitra.namaRox, hSpl.namaRox);
  uji("jana Jitra: TEST -1 / 0 sekeliling kiraan betul", hSpl.minus1 === -1 && hSpl.sifar0 === 0, hSpl.minus1 + "/" + hSpl.sifar0);
  uji("jana Jitra: nama .roz tersimpan = SMKJ 2026.roz", hSpl.namaRoz === "SMKJ 2026.roz", hSpl.namaRoz);
  uji("jana Jitra: ekor int32 pertama = 0 (templat kosong)", new window.DataView(jJitra.spl.buffer, jJitra.spl.byteOffset, jJitra.spl.byteLength).getInt32(hSpl.offAkhir, true) === 0);
  uji("jana Jitra: 'Unfortunately' wujud, int32 1454 bait sebelumnya = 0", (() => { const buf = Buffer.from(jJitra.spl); const u = buf.indexOf("Unfortunately"); return u > 0 && new window.DataView(jJitra.spl.buffer, jJitra.spl.byteOffset, jJitra.spl.byteLength).getInt32(u - 1454, true) === 0; })());
  uji("jana Jitra: .rox SAMA BAIK dengan .roz (SHA)", sha(jJitra.rox) === sha(rozJitra), sha(jJitra.rox).slice(0, 16));
  uji("jana Jitra: .rox label tahun masih 2026/2027 (tidak diubah)", Buffer.from(jJitra.rox).indexOf("2026/2027") >= 0);
  uji("jana Jitra: main.spl mengandungi guru/bilik/subjek/kelas sebenar", (() => { const buf = Buffer.from(jJitra.spl); return buf.includes("NOR ZAMZILA BINTI AHMAD @ IBRAHIM") && buf.includes("MAKMAL FIRUS 1") && buf.includes("BACAAN YASSIN") && buf.includes("1 OPAL") && buf.includes("MRY"); })());
  uji("jana Jitra: grid semua 0 (Mod B — tiada sel 6/2)", hSpl.blok.every((b) => b.bukanSifar === 0), "blok bukan-sifar: " + JSON.stringify(hSpl.blok.filter((b) => b.bukanSifar !== 0).slice(0, 3)));
  uji("jana Jitra: bukti amaran .rox sebut 2026/2027 + tiada perubahan", /2026\/2027/.test(jJitra.bukti.amaranRox || "") && /tiada perubahan/.test(jJitra.bukti.amaranRox || ""), (jJitra.bukti.amaranRox || "").slice(0, 160));
  const jJitra2 = ARC1.janaDariRoz(rozJitra, new Date(2026, 11, 7), CAP_JITRA);
  const bandingDua = samaStrukturSpl(jJitra.spl, jJitra2.spl, "NOR ZAMZILA BINTI AHMAD @ IBRAHIM");
  uji("jana Jitra: dua janaan cap sama — struktur SAMA (ID rawak sahaja berbeza)", bandingDua.sama, JSON.stringify(bandingDua.beza));
  uji("jana Jitra: dua janaan cap sama — SHA BERBEZA (ID 8-bait rawak bagi nama baharu, sifat Mod B v1.2)", sha(jJitra.spl) !== sha(jJitra2.spl) && jJitra.spl.length === jJitra2.spl.length, sha(jJitra.spl).slice(0, 12) + " vs " + sha(jJitra2.spl).slice(0, 12));

  /* §5 — Tampal tahun .rox label 9 aksara */
  uji("arcBinaRox Jitra 2027: salinan tanpa ubah (sama bait .roz)", sha(ARC1.binaRox(rozJitra, 2027)) === sha(rozJitra));
  uji("arcBinaRox Jitra 2026: salinan tanpa ubah", sha(ARC1.binaRox(rozJitra, 2026)) === sha(rozJitra));
  const t26 = ARC1.tampalTahunRox(rozJitra, 2026);
  uji("tampalTahunRox Jitra 2026: berubah=false, amaran sebut 2026/2027 + tiada perubahan", t26.berubah === false && /2026\/2027/.test(t26.amaran) && /tiada perubahan/.test(t26.amaran), t26.amaran.slice(0, 160));
  const t27 = ARC1.tampalTahunRox(rozJitra, 2027);
  uji("tampalTahunRox Jitra 2027: berubah=false, label tidak rosak", t27.berubah === false && /2026\/2027/.test(t27.amaran) && sha(t27.rox) === sha(rozJitra), t27.amaran.slice(0, 160));
  const tSk27 = ARC1.tampalTahunRox(rozSk, 2027);
  uji("kawalan: tampalTahunRox SK SELAMA 2027 berubah=true, 1 bait @355474", tSk27.berubah === true && bezaBait(tSk27.rox, rozSk).beza.length === 1 && bezaBait(tSk27.rox, rozSk).beza[0] === 355474, JSON.stringify(bezaBait(tSk27.rox, rozSk).beza));
  uji("kawalan: arcBinaRox SK SELAMA 2027 tulis 1 bait @355474", bezaBait(ARC1.binaRox(rozSk, 2027), rozSk).beza.length === 1 && bezaBait(ARC1.binaRox(rozSk, 2027), rozSk).beza[0] === 355474);

  /* §6 — DOM aliran utama Jitra */
  failKeInput(document.getElementById("failRozUtama"), rozJitraBuf, "JADUAL_WAKTU_FASA_10_EDISI_OGOS_SMK_JITRA_2026.roz");
  const domJitraOk = await tunggu(() => document.getElementById("btnJanaRoz").disabled === false);
  uji("Alatan Admin tabRoz (DOM): pilih .roz Jitra -> butang Jana AKTIF", domJitraOk);
  uji("Alatan Admin tabRoz (DOM): ringkasan 81 / 42 / 34 / 35",
    document.getElementById("ringGuru").textContent === "81" && document.getElementById("ringSubjek").textContent === "42" && document.getElementById("ringKelas").textContent === "34" && document.getElementById("ringBilik").textContent === "35",
    [document.getElementById("ringGuru").textContent, document.getElementById("ringSubjek").textContent, document.getElementById("ringKelas").textContent, document.getElementById("ringBilik").textContent].join("/"));
  uji("Alatan Admin tabRoz (DOM): info tahun 2026 (2026/2027) + pendek SMKJ",
    document.getElementById("infoRozUtamaTahun").textContent === "2026 (2026/2027)" && document.getElementById("infoRozUtamaPendek").textContent === "SMKJ" && document.getElementById("infoRozUtamaSekolah").textContent === "SEKOLAH MENENGAH KEBANGSAAN JITRA",
    [document.getElementById("infoRozUtamaTahun").textContent, document.getElementById("infoRozUtamaPendek").textContent].join(" / "));
  document.getElementById("tarikhMulaRoz").value = "2026-12-07";
  document.getElementById("tarikhMulaRoz").dispatchEvent(new window.Event("change"));
  uji("Alatan Admin tabRoz (DOM): Tarikh Mula 7/12/2026 -> Tarikh Akhir 6/12/2027", document.getElementById("tarikhAkhirRoz").value === "2027-12-06", document.getElementById("tarikhAkhirRoz").value);
  document.getElementById("btnJanaRoz").click();
  const buktiOk = await tunggu(() => /Mod B/.test(document.getElementById("buktiRoz").innerHTML || ""));
  uji("Alatan Admin tabRoz (DOM): klik Jana -> panel bukti Mod B muncul", buktiOk, (document.getElementById("buktiRoz").textContent || "").slice(0, 200));
  uji("Alatan Admin tabRoz (DOM): bukti sebut SMKJ + 2026/2027", /SMKJ/.test(document.getElementById("buktiRoz").innerHTML || "") && /2026\/2027/.test(document.getElementById("buktiRoz").innerHTML || ""));
  uji("Alatan Admin tabRoz (DOM): butang Muat Turun ZIP AKTIF selepas Jana", document.getElementById("btnMuatRoz").disabled === false);

  /* §7 — KOMERSIAL (v2.0): Jitra melalui wajah PEMBELI (fail + kod + slip)
     kemudian admin Jana. (Portal lama dibuang — tiada lagi tabBtnPortal/
     kodSekolah/namaPendekGuru/failRozPortal/btnHantar/statusHantar/pinAdmin/
     btnLoginAdmin/adminPanel/senaraiAdmin; butang admin kini "Jana" pada
     baris #badanJadual.) */
  const panggil = ARC1.panggilBackend;
  failKeInput(document.getElementById("failRozBeli"), rozJitraBuf, "JADUAL_WAKTU_FASA_10_EDISI_OGOS_SMK_JITRA_2026.roz", "application/octet-stream");
  await tunggu(() => /fail diterima/.test(document.getElementById("infoSekolahBeli").textContent || ""));
  document.getElementById("kodBeli").value = "KDA0001";
  failKeInput(document.getElementById("failSlipBeli"), slipPngBuf, "slip-bayaran.png", "image/png");
  await tidur(150);
  document.getElementById("btnHantarBeli").click();
  const submitJitraOk = await tunggu(() => /Dihantar!/.test(document.getElementById("statusBeli").textContent || ""));
  uji("Pembeli (DOM): hantar .roz Jitra + kod + slip DITERIMA", submitJitraOk, (document.getElementById("statusBeli").textContent || "").slice(0, 160));
  uji("Pembeli (DOM): 1 permohonan dalam stor mock", storMock.length === 1, "stor=" + storMock.length);
  const idJitra = storMock[0].id;
  document.getElementById("linkAdmin").click();
  await tidur(50);
  document.getElementById("pinAdmin2").value = "202020";
  document.getElementById("btnLoginAdmin2").click();
  const loginOk = await tunggu(() => !document.getElementById("adminDash").classList.contains("sembunyi"));
  uji("Komersial (DOM): log masuk admin PIN betul", loginOk);
  const barisJitra = Array.from(document.querySelectorAll("#badanJadual tr")).find((tr) => /JITRA/.test(tr.textContent || ""));
  uji("Komersial (DOM): permohonan Jitra tersenarai dalam jadual admin", !!barisJitra);
  const btnJanaJitra = barisJitra ? Array.from(barisJitra.querySelectorAll("button")).find((b) => b.textContent === "Jana") : null;
  uji("Komersial (DOM): butang Jana (Jitra) wujud pada baris itu", !!btnJanaJitra);
  if (btnJanaJitra) btnJanaJitra.click();
  const janaJitraInfo = await tunggu(() => /sudah dihurai/.test(document.getElementById("janaTemplatInfo2").textContent || ""));
  uji("Komersial (DOM): klik Jana (Jitra) -> info hurai (81 guru, Mod B)", janaJitraInfo && /81 guru/.test(document.getElementById("janaTemplatInfo2").textContent || "") && /Mod jangkaan: B/.test(document.getElementById("janaTemplatInfo2").textContent || ""), (document.getElementById("janaTemplatInfo2").textContent || "").slice(0, 200));
  uji("Komersial (DOM): butang Jana AKTIF untuk Jitra", document.getElementById("btnJanaAdmin2").disabled === false);
  document.getElementById("tarikhMulaAdmin2").value = "2026-12-07";
  document.getElementById("btnJanaAdmin2").click();
  const janaJitraSiap = await tunggu(() => /Siap/.test(document.getElementById("statusJanaAdmin2").textContent || ""));
  uji("Komersial (DOM): Jana Jitra -> Siap", janaJitraSiap, (document.getElementById("statusJanaAdmin2").textContent || "").slice(0, 200));
  const saya = await panggil("listSaya", { kod: "KDA0001" });
  const rekodJitra = saya.senarai.find((r) => r.id === idJitra);
  uji("Komersial mock: permohonan Jitra status Siap + tarikh 2026-12-07 -> 2027-12-06", !!rekodJitra && rekodJitra.status === "Siap" && rekodJitra.tarikhMula === "2026-12-07" && rekodJitra.tarikhAkhir === "2027-12-06", rekodJitra ? JSON.stringify(rekodJitra) : "tiada");
  const muat = await panggil("ambilHasil", { id: idJitra, kod: "KDA0001" });
  let aliranOk = false, aliranButir = "";
  if (muat.ok) {
    const splMuat = ARC1.b64KeBait(muat.splB64);
    const roxMuat = ARC1.b64KeBait(muat.roxB64);
    const namaRoxMuat = ARC1.namaRoxDariSpl(splMuat);
    const capMasaMuat = namaRoxMuat ? Number(namaRoxMuat.split("_")[0]) : 0;
    const jangka = ARC1.janaDariRoz(rozJitra, new Date(2026, 11, 7), capMasaMuat);
    // NOTA: spl TIDAK dibandingkan bait demi bait — ID 8-bait rawak bagi nama
    // baharu (Mod B) berbeza setiap janaan; banding struktur (topeng ID).
    const banding = samaStrukturSpl(splMuat, jangka.spl, "NOR ZAMZILA BINTI AHMAD @ IBRAHIM");
    aliranOk = banding.sama && sha(roxMuat) === sha(rozJitra) && !!namaRoxMuat;
    aliranButir = "namaRox=" + namaRoxMuat + " strukturSama=" + banding.sama + " beza=" + JSON.stringify(banding.beza) + " shaRox=" + sha(roxMuat).slice(0, 12);
  }
  uji("Komersial mock: guru ambil hasil — spl SAMA STRUKTUR dengan janaan semula (ID rawak dikecuali), .rox sama bait .roz", aliranOk, aliranButir);

  /* §8 — ZIP E2E Jitra */
  const zip = ARC1.binaZip([{ nama: "main.spl", data: jJitra.spl }, { nama: jJitra.namaRox, data: jJitra.rox }]);
  fs.mkdirSync("/tmp/arc4", { recursive: true });
  fs.writeFileSync("/tmp/arc4/ujian.zip", Buffer.from(zip));
  let unzipOk = false, unzipOut = "";
  try { unzipOut = execFileSync("unzip", ["-t", "/tmp/arc4/ujian.zip"], { encoding: "utf8" }); unzipOk = /No errors detected/.test(unzipOut); }
  catch (e) { unzipOut = String((e && e.stdout) || e.message || e); }
  uji("ZIP Jitra: unzip -t sah (CRC betul)", unzipOk, unzipOut.slice(0, 200));
  const cariEocd = (() => { for (let i = zip.length - 22; i >= 0; i--) { if (zip[i] === 0x50 && zip[i + 1] === 0x4b && zip[i + 2] === 0x05 && zip[i + 3] === 0x06) return i; } return -1; })();
  const bilPusat = zip[cariEocd + 10] | (zip[cariEocd + 11] << 8);
  uji("ZIP Jitra: 2 entri + nama .rox jangkaan", bilPusat === 2 && jJitra.namaRox === namaRoxJangka, "bil=" + bilPusat + " nama=" + jJitra.namaRox);

  /* §9 — Regresi spot-check v1.2 (penuh dalam ujian-arc3.cjs) */
  const j1 = ARC1.janaDariRoz(rozSk, new Date(2026, 11, 1), 1796574773);
  uji("regresi: SK SELAMA 1/12/2026 SAMA BAIK ff42 (SHA)", j1.mod === "A" && sha(j1.spl) === SHA_SPL_SELLER, sha(j1.spl).slice(0, 16));
  let sekatJun = null;
  try { ARC1.janaDariRoz(rozJun, new Date(2026, 11, 7), 1796611097); }
  catch (e) { sekatJun = e; }
  uji("regresi: janaDariRoz Jun LEMPAR TIADA_GURU (masih disekat)", !!sekatJun && sekatJun.arcKod === "TIADA_GURU", sekatJun ? String(sekatJun.arcKod) : "tiada ralat");
  const h7 = ARC1.tampalTarikhSpl(keBaitJsdom(splSkBuf), new Date(2026, 11, 7));
  uji("regresi: tampal-tarikh d0ec 7/12/2026 tepat 1 bait @20", bezaBait(h7.spl, keBaitJsdom(splSkBuf)).beza.length === 1 && bezaBait(h7.spl, keBaitJsdom(splSkBuf)).beza[0] === 20, JSON.stringify(bezaBait(h7.spl, keBaitJsdom(splSkBuf)).beza));

  console.log("\n== Keputusan: " + LULUS + " lulus, " + GAGAL + " gagal ==");
  if (GAGAL > 0) { console.log("Gagal:"); gagalButir.forEach((g) => console.log("  - " + g)); }
  process.exit(GAGAL > 0 ? 1 : 0);
})().catch((e) => {
  console.error("UJIAN RANAP:", e && e.stack ? e.stack : e);
  process.exit(2);
});
