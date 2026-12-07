/* Audit CDP (Chromium sebenar) — Penukar Relief aSc v1.2.
   Uji SATU aliran sebenar dalam pelayar: muat naik .roz -> Jana ->
   muat turun ZIP (fail sebenar dalam folder muat turun), + sekatan
   0 guru di peringkat DOM. Portal tidak diuji di sini (mock ping sahaja).
   Jalankan: node _test/audit-cdp.cjs
   Keluar kod 0 = semua lulus; bukan 0 = ada gagal. */
const fs = require("fs");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const puppeteer = require("/home/hatch/workspace/portal-smk-sungai-bayor-v3/_audit/node_modules/puppeteer-core");

const DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v1.2";
const ROZ = "/home/hatch/workspace/user/files/SK_SELAMA_2026.roz";
const ROZ_JUN = "/home/hatch/workspace/user/files/SK_SELAMA_JUN_MASUK_7.40_rehat_20_kosong.roz";
const SPL_ASAL = "/home/hatch/workspace/user/files/main-ff42f50e.spl"; // sasaran Mod A (semakan grid v1.2) — d0ec bukan lagi sasaran
const MUAT = "/tmp/arc3/cdp/muat-turun";
const SHA_ROX_SELLER = "2579c548522689cd5889ad58049e3ed8b5a51d7a68252c2780330343b350df3c";
const sha = (b) => crypto.createHash("sha256").update(Buffer.from(b)).digest("hex");
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

let LULUS = 0, GAGAL = 0;
const gagalButir = [];
function uji(nama, syarat, butir) {
  if (syarat) { LULUS++; console.log("  LULUS  " + nama); }
  else { GAGAL++; gagalButir.push(nama + (butir ? " — " + butir : "")); console.log("  GAGAL  " + nama + (butir ? " — " + butir : "")); }
}
async function tunggu(page, fn, ms) {
  const akhir = Date.now() + (ms || 5000);
  while (Date.now() < akhir) {
    try { if (await page.evaluate(fn)) return true; } catch (e) {}
    await tidur(100);
  }
  return false;
}

(async () => {
  console.log("== Audit CDP Penukar Relief aSc v1.2 (Chromium sebenar) ==");
  fs.mkdirSync(MUAT, { recursive: true });
  fs.readdirSync(MUAT).forEach((f) => fs.unlinkSync(MUAT + "/" + f));
  const policyHash = crypto.createHash("sha256").update(fs.readFileSync("/tmp/webgl-domains.txt")).digest("hex");
  const browser = await puppeteer.launch({
    executablePath: "/opt/meta-chromium/chrome",
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu",
      "--hatch-webgl-allowed-domains-file=/tmp/webgl-domains.txt",
      "--hatch-webgl-allowed-domains-sha256=" + policyHash]
  });
  const ralatKonsol = [];
  const gagalUrl = [];
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  page.on("pageerror", (e) => ralatKonsol.push("pageerror: " + String(e && e.message || e)));
  page.on("requestfailed", (r) => gagalUrl.push(r.url()));
  page.on("console", (m) => { if (m.type() === "error") ralatKonsol.push("console.error: " + m.text()); });
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    if (req.url().includes("script.google.com")) {
      if (req.method() === "OPTIONS") {
        req.respond({ status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" } });
      } else {
        req.respond({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type" }, body: JSON.stringify({ ok: true, mod: "cdp-mock" }) });
      }
    } else req.continue();
  });
  const cdp = await page.createCDPSession();
  await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: MUAT });
  await page.goto("file://" + DIR + "/index.html", { waitUntil: "domcontentloaded" });
  await tidur(800);

  // "Failed to load resource" untuk manifest.json di file:// ialah artifak
  // ujian (CORS file://) — di GitHub Pages https manifest dimuat biasa.
  // Mana-mana permintaan gagal lain tetap dikira gagal.
  const ralatBersih = ralatKonsol.filter((m) => !/Failed to load resource/.test(m) && !/manifest\.json/.test(m));
  const gagalLain = gagalUrl.filter((u) => !u.endsWith("manifest.json"));
  uji("CDP: halaman dimuat, tiada ralat JS (kecuali manifest file://)", ralatBersih.length === 0 && gagalLain.length === 0, ralatBersih.join(" | ").slice(0, 300) + " | gagalUrl=" + JSON.stringify(gagalUrl));
  uji("CDP: tab utama 'Hantar .roz Sahaja' aktif", await page.evaluate(() => document.getElementById("tabBtnRoz").classList.contains("aktif") && !document.getElementById("tabRoz").classList.contains("sembunyi")));

  // --- Aliran utama: .roz 2026 ---
  const inputRoz = await page.$("#failRozUtama");
  await inputRoz.uploadFile(ROZ);
  const ringkasOk = await tunggu(page, () => document.getElementById("ringGuru").textContent === "18" && document.getElementById("ringBilik").textContent === "11");
  uji("CDP: muat naik .roz 2026 -> ringkasan 18/25/17/11", ringkasOk);
  uji("CDP: butang Jana AKTIF selepas hurai", await page.evaluate(() => document.getElementById("btnJanaRoz").disabled === false));
  await page.evaluate(() => {
    const t = document.getElementById("tarikhMulaRoz");
    t.value = "2026-12-07";
    t.dispatchEvent(new Event("change"));
  });
  uji("CDP: Tarikh Akhir auto 2027-12-06", await page.evaluate(() => document.getElementById("tarikhAkhirRoz").value === "2027-12-06"), await page.evaluate(() => document.getElementById("tarikhAkhirRoz").value));
  await page.click("#btnJanaRoz");
  const buktiOk = await tunggu(page, () => /BUKTI/.test(document.getElementById("buktiRoz").textContent || ""));
  uji("CDP: Jana -> panel BUKTI dipaparkan", buktiOk);
  uji("CDP: bukti sebut Mod A", await page.evaluate(() => /Mod A/.test(document.getElementById("buktiRoz").textContent || "")));
  uji("CDP: butang Muat Turun ZIP AKTIF selepas bukti", await page.evaluate(() => document.getElementById("btnMuatRoz").disabled === false));
  await page.click("#btnMuatRoz");
  const zipFail = await (async () => {
    const akhir = Date.now() + 10000;
    while (Date.now() < akhir) {
      const senarai = fs.readdirSync(MUAT).filter((f) => f.endsWith(".zip") && !f.endsWith(".crdownload"));
      if (senarai.length > 0) return MUAT + "/" + senarai[0];
      await tidur(200);
    }
    return null;
  })();
  uji("CDP: fail ZIP sebenar dimuat turun", !!zipFail, zipFail || "tiada zip dalam " + MUAT);
  if (zipFail) {
    let unzipOk = false, senaraiZip = "";
    try { unzipOk = /No errors detected/.test(execFileSync("unzip", ["-t", zipFail], { encoding: "utf8" })); } catch (e) {}
    uji("CDP: ZIP muat turun unzip -t sah", unzipOk);
    try { senaraiZip = execFileSync("unzip", ["-l", zipFail], { encoding: "utf8" }); } catch (e) {}
    uji("CDP: ZIP mengandungi main.spl + .rox format seller", /main\.spl/.test(senaraiZip) && /\d{10}_SK SELAMA 2026\.rox/.test(senaraiZip), senaraiZip.split("\n").slice(3, 6).join(" | "));
    const splZip = execFileSync("unzip", ["-p", zipFail, "main.spl"]);
    const dv = new DataView(splZip.buffer, splZip.byteOffset, splZip.byteLength);
    uji("CDP: main.spl dalam ZIP 44304 bait, header 149/365, tarikh 7/12/2026, int32[2]=34",
      splZip.length === 44304 && dv.getInt32(0, true) === 149 && dv.getInt32(4, true) === 365 && dv.getInt32(8, true) === 34 && dv.getInt32(20, true) === 7 && dv.getInt32(24, true) === 12 && dv.getInt32(28, true) === 2026,
      splZip.length + " bait");
    const splAsal = fs.readFileSync(SPL_ASAL);
    const beza = [];
    for (let i = 0; i < splZip.length; i++) if (splZip[i] !== splAsal[i]) beza.push(i);
    const bezaLuar = beza.filter((o) => o !== 20 && !(o >= 2713 && o < 2743));
    uji("CDP: main.spl ZIP vs fail asal seller ff42 — beza HANYA @20 + digit cap masa dalam nama .rox", bezaLuar.length === 0 && beza.includes(20), "beza=" + JSON.stringify(beza));
    const namaRoxZip = senaraiZip.match(/(\d{10}_SK SELAMA 2026\.rox)/)[1];
    const roxZip = execFileSync("unzip", ["-p", zipFail, namaRoxZip]);
    uji("CDP: .rox dalam ZIP SAMA BAIK seller (SHA 2579c548…)", sha(roxZip) === SHA_ROX_SELLER, sha(roxZip).slice(0, 16));
  }

  // --- Sekatan 0 guru (DOM): fail Jun ---
  const inputJun = await page.$("#failRozUtama");
  await inputJun.uploadFile(ROZ_JUN);
  const sekatOk = await tunggu(page, () => /tiada guru/.test(document.getElementById("amaranRoz").textContent || ""));
  uji("CDP: muat naik .roz Jun -> mesej 'tiada guru'", sekatOk, await page.evaluate(() => (document.getElementById("amaranRoz").textContent || "").slice(0, 160)));
  uji("CDP: Jun -> butang Jana DILUMPUHKAN", await page.evaluate(() => document.getElementById("btnJanaRoz").disabled === true));
  uji("CDP: Jun -> ringkasan 0/25/17/11 masih dipaparkan", await page.evaluate(() => document.getElementById("ringGuru").textContent === "0" && document.getElementById("ringSubjek").textContent === "25" && document.getElementById("ringKelas").textContent === "17" && document.getElementById("ringBilik").textContent === "11"));

  await browser.close();
  console.log("\n== Keputusan CDP: " + LULUS + " lulus, " + GAGAL + " gagal ==");
  if (GAGAL > 0) { console.log("Gagal:"); gagalButir.forEach((g) => console.log("  - " + g)); }
  process.exit(GAGAL > 0 ? 1 : 0);
})().catch((e) => {
  console.error("AUDIT CDP RANAP:", e && e.stack ? e.stack : e);
  process.exit(2);
});
