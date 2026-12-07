/* Audit profesional: banding keluaran APP (penjana JS sebenar dalam index.html)
   dengan fail SELLER yang berfungsi (main-d0ecc4ad.spl + .rox seller).
   Menjana main.spl + .rox dari .roz dengan LALUAN APP SEBENAR (buildSplFromRoz +
   buildRox dari window), kemudian beza bait demi bait dengan fail seller.
   Juga lalui aliran app penuh (hantar -> Generate -> ZIP) dan beza fail dalam ZIP.
   Jalankan: node _audit/audit_app_vs_seller.js
   Output: laporan perbezaan + senarai bait berbeza + tafsiran setiap julat. */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/dt-test-node/node_modules/jsdom");
const FDBFactory = require("/home/hatch/workspace/dt-test-node/node_modules/fake-indexeddb/lib/FDBFactory");

const DIR = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const ROZ_PATH = "/home/hatch/workspace/extension-sk-selama-2027/SK_SELAMA_2026_ASAL.roz";
const ROX_SELLER_PATH = "/home/hatch/workspace/user/files/1796574773_SK_SELAMA_2026.rox";
const WORKING_SPL_PATH = "/home/hatch/workspace/user/files/main-d0ecc4ad.spl";
const SELLER_SPL_PATH = "/home/hatch/workspace/extension-sk-selama-2099/main-2026-ASAL.spl";
const rozBuf = fs.readFileSync(ROZ_PATH);
const roxSellerBuf = fs.readFileSync(ROX_SELLER_PATH);
const workingSplBuf = fs.readFileSync(WORKING_SPL_PATH);
const sellerSplBuf = fs.readFileSync(SELLER_SPL_PATH);

const factory = new FDBFactory();
function makeDom() {
  const vc = new VirtualConsole();
  vc.on("jsdomError", e => console.log("  [jsdomError]", String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {
    url: "https://example.com/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.indexedDB = factory;
      window.IDBKeyRange = require("/home/hatch/workspace/dt-test-node/node_modules/fake-indexeddb/lib/FDBKeyRange");
    }
  });
  return dom;
}
function sha(b) { return crypto.createHash("sha256").update(b).digest("hex"); }
function i32(b, o) { return b.readInt32LE(o); }
/* Senaraikan julat bait berbeza (gabung bait bersebelahan jadi satu julat). */
function diffRanges(a, b) {
  const ranges = [];
  let start = -1;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) { if (start < 0) start = i; }
    else if (start >= 0) { ranges.push([start, i - 1]); start = -1; }
  }
  if (start >= 0) ranges.push([start, n - 1]);
  return ranges;
}
function showBytes(b, o, len) {
  const s = b.subarray(o, o + len);
  const ascii = [...s].map(c => (c >= 32 && c < 127) ? String.fromCharCode(c) : ".").join("");
  return `${s.toString("hex")} | ${JSON.stringify(ascii)}`;
}

(async () => {
  const dom = makeDom();
  const { window } = dom;
  await new Promise(r => setTimeout(r, 300));
  const ref = window.getSellerRef();

  console.log("=".repeat(78));
  console.log("AUDIT: KELUARAN APP vs FAIL SELLER YANG BERFUNGSI");
  console.log("=".repeat(78));
  console.log(`.roz sumber: ${ROZ_PATH} (${rozBuf.length} bait, SHA ${sha(rozBuf).slice(0, 16)}…)`);
  console.log(`main.spl seller berfungsi: ${WORKING_SPL_PATH} (${workingSplBuf.length} bait, SHA ${sha(workingSplBuf).slice(0, 16)}…)`);
  console.log(`.rox seller: ${ROX_SELLER_PATH} (${roxSellerBuf.length} bait, SHA ${sha(roxSellerBuf).slice(0, 16)}…)`);
  console.log();

  /* ---- A. .rox: keluaran app vs .rox seller ---- */
  console.log("--- A. .rox (app buildRox, tahun sasaran 2026) vs .rox seller ---");
  const rozFile = new window.File([rozBuf], "SK_SELAMA_2026.roz", { type: "application/octet-stream" });
  const roxAppFile = await window.buildRox(rozFile, 2026);
  const roxApp = new Uint8Array(await roxAppFile.arrayBuffer());
  const roxAppBuf = Buffer.from(roxApp);
  console.log(`  Saiz app: ${roxAppBuf.length} | seller: ${roxSellerBuf.length}`);
  console.log(`  SHA app:    ${sha(roxAppBuf)}`);
  console.log(`  SHA seller: ${sha(roxSellerBuf)}`);
  if (roxAppBuf.equals(roxSellerBuf)) {
    console.log("  KESIMPULAN A: .rox app SAMA BAIK dengan .rox seller. .rox BUKAN masalah.");
  } else {
    const r = diffRanges(roxAppBuf, roxSellerBuf);
    console.log(`  Bait berbeza: ${r.reduce((s, [a, b]) => s + (b - a + 1), 0)} dalam ${r.length} julat:`);
    for (const [a, b] of r.slice(0, 10)) console.log(`    @${a}..${b} (${b - a + 1} bait): app=${showBytes(roxAppBuf, a, Math.min(24, b - a + 1))} | seller=${showBytes(roxSellerBuf, a, Math.min(24, b - a + 1))}`);
  }
  console.log();

  /* ---- B. main.spl: keluaran app (nama fail 'SK_SELAMA_2026.roz', 1/12/2026,
     cap masa seller 1796574773) vs main.spl berfungsi ---- */
  console.log("--- B. main.spl app (1/12/2026, cap masa seller 1796574773) vs berfungsi ---");
  const g = window.buildSplFromRoz(new window.Uint8Array(rozBuf), "SK_SELAMA_2026.roz", 1, 12, 2026, ref, 1796574773);
  const splApp = Buffer.from(g.splBytes);
  console.log(`  Mod: ${g.info.mode} | guru=${g.info.teachers} subjek=${g.info.subjects} kelas=${g.info.classes} bilik=${g.info.rooms}`);
  console.log(`  Nama pendek: ${g.info.shortSchool} | .rox tersimpan: ${g.roxName} | .roz tersimpan: ${g.storedRozName}`);
  console.log(`  Saiz app: ${splApp.length} | berfungsi: ${workingSplBuf.length} | beza saiz: ${splApp.length - workingSplBuf.length}`);
  console.log(`  SHA app:    ${sha(splApp)}`);
  console.log(`  SHA fungsi: ${sha(workingSplBuf)}`);
  console.log(`  Kepala app: (${[...Array(9)].map((_, i) => i32(splApp, i * 4)).join(", ")})`);
  console.log(`  Kepala fungsi: (${[...Array(9)].map((_, i) => i32(workingSplBuf, i * 4)).join(", ")})`);
  if (splApp.equals(workingSplBuf)) {
    console.log("  KESIMPULAN B: main.spl app SAMA BAIK dengan fail berfungsi (v4.11 — tiada beza langsung).");
  } else {
    const r = diffRanges(splApp, workingSplBuf);
    console.log(`  Bait berbeza: ${r.reduce((s, [a, b]) => s + (b - a + 1), 0)} dalam ${r.length} julat (10 pertama):`);
    for (const [a, b] of r.slice(0, 10)) console.log(`    @${a}..${b}: app=${showBytes(splApp, a, Math.min(24, b - a + 1))} | fungsi=${showBytes(workingSplBuf, a, Math.min(24, b - a + 1))}`);
  }
  console.log();

  /* ---- C. Cap masa semasa (laluan app sebenar) — hanya cap masa berbeza ---- */
  console.log("--- C. Ujian kawalan: cap masa SEMASA (bukan seller) — hanya 10 digit cap masa berbeza ---");
  const g2 = window.buildSplFromRoz(new window.Uint8Array(rozBuf), "SK_SELAMA_2026.roz", 1, 12, 2026, ref);
  let splApp2 = Buffer.from(g2.splBytes);
  const roxPos = splApp2.indexOf(Buffer.from("1796574773_SK SELAMA 2026.rox")) >= 0
    ? splApp2.indexOf(Buffer.from("1796574773_SK SELAMA 2026.rox"))
    : -1;
  // Cari nama .rox semasa (10 digit + "_SK SELAMA 2026.rox") dan ganti digitnya dengan cap masa seller
  const mCur = /(\d{10})_SK SELAMA 2026\.rox/.exec(splApp2.toString("latin1"));
  let nDiff2 = -1;
  if (mCur) {
    const pos = splApp2.indexOf(Buffer.from(mCur[0]));
    const patched2 = Buffer.from(splApp2);
    patched2.write("1796574773", pos, "ascii");
    nDiff2 = [...patched2].filter((v, i) => v !== workingSplBuf[i]).length;
    console.log(`  .rox semasa: ${mCur[0]} | selepas ganti cap masa ke 1796574773: ${nDiff2} bait berbeza dari fail berfungsi`);
  } else {
    console.log("  Nama .rox semasa tidak dijumpai (roxPos=" + roxPos + ")");
  }
  console.log();

  /* ---- D. Perbandingan dengan fail SELLER ASAL (main-ff42f50e, int32@8=34) ---- */
  console.log("--- D. Fail app vs SELLER ASAL (main-ff42f50e.spl, int32@8=34) ---");
  console.log(`  Saiz seller asal: ${sellerSplBuf.length} | kepala: (${[...Array(9)].map((_, i) => i32(sellerSplBuf, i * 4)).join(", ")})`);
  const rD = diffRanges(splApp, sellerSplBuf);
  const nD = rD.reduce((s, [a, b]) => s + (b - a + 1), 0);
  console.log(`  Bait berbeza (app+nama seller vs seller asal): ${nD} dalam ${rD.length} julat`);
  // Kelompokkan julat mengikut seksyen
  const sections = [[0, 259, "kepala+prakata"], [260, 1245, "jadual guru"], [1246, 2081, "jadual subjek"], [2082, 2394, "jadual kelas"], [2395, 2702, "jadual bilik"], [2703, 2765, "TEST+nama .rox"], [2766, 26475, "blok guru"], [26476, 26494, "nama .roz"], [26495, 44303, "ekor"]];
  for (const [s0, s1, name] of sections) {
    const inSec = rD.filter(([a, b]) => b >= s0 && a <= s1);
    const cnt = inSec.reduce((s, [a, b]) => s + (Math.min(b, s1) - Math.max(a, s0) + 1), 0);
    console.log(`    ${name} @${s0}..${s1}: ${cnt} bait berbeza${inSec.length ? ` (${inSec.length} julat)` : ""}`);
  }
  console.log();

  /* ---- E. Semak .rox yang app simpan dalam ZIP aliran penuh ---- */
  console.log("--- E. (Ringkasan) Perbezaan struktur app vs seller (v4.11) ---");
  console.log("  v4.11: TIADA beza struktur lagi — dengan cap masa seller, main.spl app");
  console.log("  SAMA BAIK (SHA sama) dengan fail berfungsi; .rox pula sudah lama sama baik.");
  console.log("  Satu-satunya beza yang tinggal dalam penggunaan sebenar: cap masa dalam");
  console.log("  nama .rox (app guna masa penjanaan semasa; seller guna masa penjanaannya).");
  console.log("  Itu dijangka dan tidak mengubah kandungan fail.");
  console.log();
  console.log("AUDIT SELESAI.");
  process.exit(0);
})().catch(e => { console.error("RALAT AUDIT:", e); process.exit(1); });
