/* Ujian muat turun SEBENAR (Chromium headless + CDP) — v4.8 GitHub Pages.
   Hidangkan pakej melalui HTTP tempatan, pandu Chromium sebenar:
   hantar .roz sebenar -> Admin PIN 202020 -> tarikh mula 1 Dis 2028 ->
   Generate -> klik pautan <a> muat turun -> semak fail BETUL-BETUL sampai
   ke folder Downloads (saiz + bait + label tahun).
   Jalankan: node _test/cdp_download_test.js
   Nota: ujian ini TIDAK guna jsdom/fake-indexeddb — ini pelayar sebenar. */
const fs = require("fs");
const crypto = require("crypto");
const path = require("path");
const { spawn } = require("child_process");

const CHROME = "/opt/meta-chromium/chrome";
const PORT = 9222;
const PKG = path.join(__dirname, "..");
const DL_DIR = "/tmp/ste-v4-downloads";
const PROFILE = "/tmp/ste-v4-profile";
const ROZ = "/home/hatch/workspace/extension-sk-selama-2027/SK_SELAMA_2026_ASAL.roz";
const SELLER_SPL = "/home/hatch/workspace/extension-sk-selama-2099/main-2026-ASAL.spl";
const ROZ_SHA = "2579c548522689cd5889ad58049e3ed8b5a51d7a68252c2780330343b350df3c";
// file:// — pelayar khas VM ini sekat navigasi ke server HTTP tempatan
// (chrome-error://chromewebdata/), jadi muatkan pakej terus dari disk.
// Nota: Service Worker tidak berdaftar atas file:// (app tangkap ralat itu).
const BASE = "file://" + path.join(PKG, "index.html");

const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  LULUS:", name); }
  else { fail++; console.log("  GAGAL:", name); }
}
async function waitFor(fn, timeoutMs, label) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try { if (await fn()) return true; } catch (e) { /* cuba lagi */ }
    await sleep(200);
  }
  console.log("  (tamat masa menunggu: " + label + ")");
  return false;
}

async function main() {
  fs.rmSync(DL_DIR, { recursive: true, force: true });
  fs.mkdirSync(DL_DIR, { recursive: true });
  fs.rmSync(PROFILE, { recursive: true, force: true });

  // Chromium Meta wajibkan dasar WebGL: fail /tmp/webgl-domains.txt + hash SHA-256
  // (salinan kekal: ~/workspace/buku-sksu-2027/_audit/webgl-domains.txt).
  const policyHash = crypto.createHash("sha256").update(fs.readFileSync("/tmp/webgl-domains.txt")).digest("hex");
  const chrome = spawn(CHROME, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
    "--no-proxy-server",
    "--window-size=1280,900", "--user-data-dir=" + PROFILE,
    "--hatch-webgl-allowed-domains-file=/tmp/webgl-domains.txt",
    "--hatch-webgl-allowed-domains-sha256=" + policyHash,
    "--remote-debugging-port=" + PORT, "about:blank",
  ], { stdio: "ignore" });

  const cleanup = () => { try { chrome.kill("SIGKILL"); } catch (e) {} };
  process.on("exit", cleanup);

  try {
    // Tunggu DevTools.
    let targets = null;
    for (let i = 0; i < 50; i++) {
      await sleep(200);
      try {
        const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
        targets = await res.json();
        if (targets && targets.length) break;
      } catch (e) { /* belum sedia */ }
    }
    check("Chromium DevTools hidup", !!targets && targets.length > 0);
    if (!targets) throw new Error("DevTools tidak hidup");
    const page = targets.find(t => t.type === "page");
    check("tab page ditemui", !!page);
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let mid = 0;
    const pending = new Map();
    ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    };
    const send = (method, params) => new Promise((resolve, reject) => {
      const id = ++mid;
      pending.set(id, m => (m.error ? reject(new Error(method + ": " + m.error.message)) : resolve(m.result || {})));
      ws.send(JSON.stringify({ id, method, params: params || {} }));
      setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error(method + ": timeout")); } }, 15000);
    });
    const evalJs = async (expr, awaitPromise) => {
      const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: !!awaitPromise, returnByValue: true });
      if (r.exceptionDetails) throw new Error("JS: " + JSON.stringify(r.exceptionDetails).slice(0, 300));
      return r.result ? r.result.value : undefined;
    };

    await send("Page.enable");
    await send("Runtime.enable");
    // Benarkan muat turun ke folder khas.
    try {
      await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: DL_DIR, eventsEnabled: true });
      console.log("  (download behavior: Browser.setDownloadBehavior)");
    } catch (e) {
      await send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: DL_DIR });
      console.log("  (download behavior: Page.setDownloadBehavior)");
    }

    await send("Page.navigate", { url: BASE });
    const loaded = await waitFor(async () => (await evalJs("document.readyState")) === "complete", 10000, "page load");
    check("page load lengkap", loaded);
    console.log("  (url: " + (await evalJs("location.href")) + " | title: " + (await evalJs("document.title")) + ")");
    await sleep(1000);
    check("tajuk page dimuat", (await evalJs("document.title")) === "School Timetable Extension & File Delivery");
    check("hero dipaparkan", (await evalJs("document.querySelector('#view-home h1') ? document.querySelector('#view-home h1').textContent : ''")).includes("School Timetable"));

    console.log("== Hantar .roz sebenar (DOM.setFileInputFiles) ==");
    const doc = await send("DOM.getDocument", { depth: -1 });
    const q = async sel => (await send("DOM.querySelector", { nodeId: doc.root.nodeId, selector: sel })).nodeId;
    const inRoz = await q("#inRoz");
    await send("DOM.setFileInputFiles", { files: [ROZ], nodeId: inRoz });
    await sleep(300);
    check("chip .roz dipaparkan selepas pilih fail", await evalJs("document.getElementById('chipRoz').classList.contains('show')"));
    await evalJs("document.getElementById('fCode').value='KBA1008'; document.getElementById('fShort').value='SKS';");
    await evalJs("window.submitRequest()", true);
    const submitted = await waitFor(async () => (await evalJs("window.dbAll().then(r=>r.length)", true)) === 1, 5000, "submit disimpan");
    check("permohonan disimpan dalam IndexedDB", submitted);

    console.log("== Admin + Generate tarikh 1 Dis 2028 ==");
    await evalJs("window.go('admin')");
    await evalJs("document.getElementById('adminPin').value='202020'; window.adminLogin();");
    await sleep(500);
    check("panel admin dibuka", await evalJs("!document.getElementById('adminPanel').hidden"));
    await evalJs("window.renderAdmin()");
    await sleep(500);
    await evalJs("document.getElementById('setStart').value='2028-12-01'; document.getElementById('setStart').dispatchEvent(new Event('change',{bubbles:true}));");
    await sleep(100);
    const genOk = await evalJs("(()=>{const b=document.querySelector('#adminList [data-action=\"generate\"]'); if(!b) return false; b.click(); return true;})()");
    check("butang Generate ditemui + diklik", genOk === true);
    const ready = await waitFor(async () => (await evalJs("window.dbAll().then(r=>r[0]&&r[0].status)", true)) === "ready", 5000, "Generate Ready");
    check("Generate: status jadi Sedia", ready);
    check("nota penjana tunjuk Dec 2028", (await evalJs("document.getElementById('genNote').textContent")).includes("Dec 2028"));
    check("TIADA amaran templat pada kad (v4.9: penjana bina fail penuh)", !(await evalJs("document.getElementById('adminList').textContent")).includes("templat kosong"));
    check("toast sebut 'dibina dari .roz' (v4.9)", (await evalJs("document.getElementById('toast').textContent")).includes("dibina dari .roz"));

    console.log("== MUAT TURUN main.spl (klik pautan <a> sebenar) ==");
    const splHref = await evalJs("document.querySelector('#adminList a[data-action=\"download\"][data-kind=\"spl\"]').getAttribute('href')");
    check("href main.spl ialah blob:", typeof splHref === "string" && splHref.startsWith("blob:"));
    await evalJs("document.querySelector('#adminList a[data-action=\"download\"][data-kind=\"spl\"]').click()");
    const splLanded = await waitFor(() => fs.existsSync(path.join(DL_DIR, "main.spl")), 10000, "main.spl sampai");
    check("main.spl SAMPAI ke folder Downloads", splLanded);
    if (splLanded) {
      const b = fs.readFileSync(path.join(DL_DIR, "main.spl"));
      check("main.spl dimuat turun: saiz 44304 (v4.11: penjana Mod A, nama format seller)", b.length === 44304);
      check("main.spl dimuat turun: tarikh 1/12/2028", b.readInt32LE(20) === 1 && b.readInt32LE(24) === 12 && b.readInt32LE(28) === 2028);
      check("main.spl dimuat turun: kepala 149/365, int32@8 == 6 (penjana)", b.readInt32LE(0) === 149 && b.readInt32LE(4) === 365 && b.readInt32LE(8) === 6);
      check("main.spl dimuat turun: ADA data sekolah (nama guru SITI NOR)", b.includes(Buffer.from("SITI NOR")));
    }
    check("toast 'Memuat turun main.spl' dipaparkan", (await evalJs("document.getElementById('toast').textContent")).includes("Memuat turun main.spl"));

    console.log("== MUAT TURUN .rox (klik pautan <a> sebenar) ==");
    await evalJs("document.querySelector('#adminList a[data-action=\"download\"][data-kind=\"rox\"]').click()");
    // v4.11: nama .rox format seller '<capmasa>_SK SELAMA 2028.rox' (dari kandungan .roz, bukan nama fail dihantar).
    const roxNameDl = await evalJs("window.dbAll().then(r=>r[0]&&r[0].files.rox.name)", true);
    check(".rox: nama format seller '<capmasa>_SK SELAMA 2028.rox'", typeof roxNameDl === "string" && /^\d{10}_SK SELAMA 2028\.rox$/.test(roxNameDl));
    const roxLanded = await waitFor(() => typeof roxNameDl === "string" && fs.existsSync(path.join(DL_DIR, roxNameDl)), 10000, ".rox sampai");
    check(".rox SAMPAI ke folder Downloads", roxLanded);
    if (roxLanded) {
      const b = fs.readFileSync(path.join(DL_DIR, roxNameDl));
      check(".rox dimuat turun: saiz 402017", b.length === 402017);
      check(".rox dimuat turun: label tahun #1167 jadi 2028", b.slice(355471, 355475).toString() === "2028");
      let diff = 0; const roz = fs.readFileSync(ROZ);
      for (let i = 0; i < b.length; i++) if (b[i] !== roz[i]) diff++;
      check(".rox dimuat turun: hanya 1 bait berbeza dari .roz asal", diff === 1);
    }

    console.log("== Daftar templat penuh -> tiada gangguan pada fail penjana (v4.9) ==");
    const inTpl = await q("#inTpl");
    await send("DOM.setFileInputFiles", { files: [SELLER_SPL], nodeId: inTpl });
    await sleep(800);
    // v4.9: permohonan sudah ada main.spl PENUH dari penjana (tiada amaran) — daftar templat
    // TIDAK patut sentuh failnya (kemas kini automatik hanya untuk yang ada amaran; diuji dalam jsdom §16).
    check("daftar templat: permohonan kekal tanpa amaran", (await evalJs("window.dbAll().then(r=>r[0]&&r[0].templateWarning)", true)) === false);
    check("daftar templat: main.spl kekal 44304 (fail penjana, bukan diganti templat)", (await evalJs("window.dbAll().then(r=>r[0]&&r[0].files.spl.size)", true)) === 44304);
    check("daftar templat: .rox kekal nama format seller", /^\d{10}_SK SELAMA 2028\.rox$/.test(await evalJs("window.dbAll().then(r=>r[0]&&r[0].files.rox.name)", true)));
    check("daftar templat: tiada toast kemas kini automatik (tiada yang perlu dikemas kini)", !(await evalJs("document.getElementById('toast').textContent")).includes("dikemas kini automatik"));

    console.log("== Refresh: kekal Ready ==");
    await send("Page.navigate", { url: BASE });
    await sleep(2000);
    check("selepas refresh: status kekal Ready", (await evalJs("window.dbAll().then(r=>r[0]&&r[0].status)", true)) === "ready");

    ws.close();
  } catch (e) {
    console.error("Ujian CDP ranap:", e.message);
    fail++;
  } finally {
    cleanup();
  }
  console.log(`\nRINGKASAN CDP: ${pass} lulus, ${fail} gagal`);
  process.exit(fail ? 1 : 0);
}

main();
