/* Ujian index.html — School Timetable Extension v4.1 (GitHub Pages)
   Aliran: hantar .roz SEBENAR -> My Submissions (Menunggu) -> Admin PIN 202020 ->
   taip 3000 -> tekan Generate TERUS (tiada ketikan lain) -> Sedia ->
   pautan <a> muat turun hidup -> refresh (JSDOM baharu, IndexedDB sama) ->
   kekal Sedia. Storan: IndexedDB (fake-indexeddb, dikongsi antara dua JSDOM).
   Jalankan: node _test/test.js */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/dt-test-node/node_modules/jsdom");
const FDBFactory = require("/home/hatch/workspace/dt-test-node/node_modules/fake-indexeddb/lib/FDBFactory");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const ROZ_PATH = "/home/hatch/workspace/extension-sk-selama-2027/SK_SELAMA_2026_ASAL.roz";
const rozBuf = fs.readFileSync(ROZ_PATH);
const ROZ_SHA = crypto.createHash("sha256").update(rozBuf).digest("hex");
const EXPECTED_TPL_SHA = "e78a0c03934c0a9fdf946cc1c3a5dc0f00400427a5456c6479a78b306a02325d";

const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  LULUS:", name); }
  else { fail++; console.log("  GAGAL:", name); }
}
function txt(doc, sel) { const el = doc.querySelector(sel); return el ? el.textContent : ""; }

const factory = new FDBFactory(); // dikongsi: dom2 "refresh" baca DB yang sama
function makeDom() {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", e => {
    const msg = (e.detail && e.detail.stack ? e.detail.stack.split("\n")[0] : e.message || String(e));
    // jsdom tidak laksana navigasi pautan — bunyi ini dijangka bila pautan <a> diklik
    // dalam ujian, bukan ralat app. Tapis hanya mesej itu.
    if (/Not implemented: navigation/.test(msg)) return;
    errors.push("jsdomError: " + msg);
  });
  vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));
  const registry = { created: [], revoked: [] };
  let n = 0;
  const dom = new JSDOM(html, {
    url: "http://localhost/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.indexedDB = factory;
      window.URL.createObjectURL = blob => { const u = "blob:fake-" + (++n); registry.created.push(u); return u; };
      window.URL.revokeObjectURL = u => { registry.revoked.push(u); };
      window.scrollTo = () => {};
    }
  });
  return { dom, window: dom.window, document: dom.window.document, errors, registry };
}

(async () => {
  console.log("== 0. Templat terbenam (dari sumber HTML) ==");
  const m = html.match(/const MAIN_SPL_TEMPLATE_B64 = "([^"]+)";/);
  check("templat ditemui dalam HTML", !!m);
  const tplBuf = m ? Buffer.from(m[1], "base64") : Buffer.alloc(0);
  check("templat 16781 bait", tplBuf.length === 16781);
  check("templat SHA-256 tidak berubah", crypto.createHash("sha256").update(tplBuf).digest("hex") === EXPECTED_TPL_SHA);
  check("fail .roz sebenar SHA sepadan", ROZ_SHA === "2579c548522689cd5889ad58049e3ed8b5a51d7a68252c2780330343b350df3c");

  const { dom, window, document, errors, registry } = makeDom();
  await sleep(400);

  console.log("== 1. Muat halaman ==");
  check("tiada ralat jsdom semasa muat", errors.length === 0);
  check("tajuk hero wujud", txt(document, "#view-home h1").includes("School Timetable"));
  check("lencana PERCUMA wujud", txt(document, ".badge-free").includes("FREE"));
  check("tiada bahagian resit bayaran (borang cuma 01 + 02)", !txt(document, "#view-submit").includes("03.") && !/payment slip image|upload payment slip/i.test(txt(document, "#view-submit")));
  check("tiada data v2 dalam localStorage", window.localStorage.getItem("ste_submissions_v1") === null);

  console.log("== 2. Hantar permohonan .roz sebenar ==");
  window.go("submit");
  document.getElementById("fCode").value = "KBA1008";
  document.getElementById("fShort").value = "SKS";
  const rozFile = new window.File([rozBuf], "SK_SELAMA_2026.roz", { type: "application/octet-stream" });
  window.setRoz(rozFile);
  check("chip fail .roz dipaparkan", document.getElementById("chipRoz").classList.contains("show"));
  await window.submitRequest();
  await sleep(200);
  const rows1 = await window.dbAll();
  check("1 permohonan disimpan dalam IndexedDB", rows1.length === 1);
  check("kod + nama pendek betul", rows1[0] && rows1[0].code === "KBA1008" && rows1[0].shortName === "SKS");
  check("status Menunggu", rows1[0] && rows1[0].status === "wait");
  const storedRoz = rows1[0] && rows1[0].files && rows1[0].files.roz;
  check("fail .roz disimpan sebagai File", storedRoz instanceof window.File);
  check(".roz dalam IDB: saiz 402017", storedRoz && storedRoz.size === 402017);
  check(".roz dalam IDB: SHA-256 sama dengan fail asal", storedRoz && crypto.createHash("sha256").update(Buffer.from(await storedRoz.arrayBuffer())).digest("hex") === ROZ_SHA);
  check("mesej berjaya dipaparkan", txt(document, "#submitMsg").includes("Submitted"));

  console.log("== 3. My Submissions — pautan <a> .roz ==");
  window.go("my");
  document.getElementById("myCode").value = "KBA1008";
  await window.loadMine();
  await sleep(200);
  check("senarai tunjuk KBA1008", txt(document, "#myList").includes("KBA1008"));
  check("status Menunggu dipaparkan", txt(document, "#myList").includes("Waiting for admin"));
  const rozA = document.querySelector('#myList a[data-action="download"][data-kind="roz"]');
  check("muat turun .roz ialah elemen <a> sebenar", !!rozA && rozA.tagName === "A");
  check("href <a> .roz ialah blob:", !!rozA && rozA.getAttribute("href").startsWith("blob:"));
  check("atribut download .roz betul", !!rozA && rozA.getAttribute("download") === "SK_SELAMA_2026.roz");
  check("pautan 'Open in new tab' wujud untuk .roz", !!document.querySelector('#myList a[data-action="open"][data-kind="roz"]'));
  rozA.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(50);
  check("ketik muat turun .roz: toast 'Memuat turun…'", txt(document, "#toast").includes("Memuat turun SK_SELAMA_2026.roz"));

  console.log("== 4. Admin — PIN salah, kemudian betul ==");
  window.go("admin");
  document.getElementById("adminPin").value = "0000";
  window.adminLogin();
  await sleep(100);
  check("PIN salah: panel admin kekal tersorok", document.getElementById("adminPanel").hidden === true);
  document.getElementById("adminPin").value = "202020";
  window.adminLogin();
  await sleep(200);
  check("PIN 202020: panel admin dibuka", document.getElementById("adminPanel").hidden === false);
  await window.renderAdmin();
  await sleep(200);
  check("admin nampak permohonan KBA1008", txt(document, "#adminList").includes("KBA1008"));

  console.log("== 5. Ketik Generate TERUS selepas taip 3000 (uji pepijat ditelan) ==");
  const genBtnBefore = document.querySelector('#adminList [data-action="generate"]');
  check("butang Generate wujud (data-action, bukan onclick)", !!genBtnBefore);
  document.getElementById("setYear").value = "3000";
  document.getElementById("setYear").dispatchEvent(new window.Event("change", { bubbles: true }));
  await sleep(50);
  const genBtnAfter = document.querySelector('#adminList [data-action="generate"]');
  check("medan tahun 'change' TIDAK bina semula senarai (nod butang sama)", genBtnAfter === genBtnBefore);
  check("nota penjana dikemas kini ke tahun 3000", txt(document, "#genNote").includes("3000"));
  check("tahun 3000 disimpan", window.localStorage.getItem("ste_year") === "3000");
  const t0 = Date.now();
  genBtnAfter.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  let readyMs = -1;
  for (let i = 0; i < 40; i++) {
    await sleep(50);
    const rows = await window.dbAll();
    if (rows[0] && rows[0].status === "ready") { readyMs = Date.now() - t0; break; }
  }
  check("Generate: status jadi Sedia", readyMs >= 0);
  check("Generate: siap bawah 2 saat (" + readyMs + "ms)", readyMs >= 0 && readyMs < 2000);
  await sleep(200);
  await window.renderAdmin();
  await sleep(200);
  check("admin tunjuk Ready to download", txt(document, "#adminList").includes("Ready to download"));

  console.log("== 6. Fail terjana — bait tepat ==");
  const rows2 = await window.dbAll();
  const sub = rows2[0];
  const splBuf = sub && sub.files.spl ? Buffer.from(await sub.files.spl.arrayBuffer()) : null;
  check("main.spl: saiz 16781", splBuf && splBuf.length === 16781);
  check("main.spl: int32@28 == 3000", splBuf && splBuf.readInt32LE(28) === 3000);
  check("main.spl: kepala 149/365 kekal", splBuf && splBuf.readInt32LE(0) === 149 && splBuf.readInt32LE(4) === 365);
  check("main.spl: hanya bait 28-29 berubah dari templat", splBuf && (() => { const d = []; for (let i = 0; i < tplBuf.length; i++) if (tplBuf[i] !== splBuf[i]) d.push(i); return d.length === 2 && d[0] === 28 && d[1] === 29; })());
  const roxBuf = sub && sub.files.rox ? Buffer.from(await sub.files.rox.arrayBuffer()) : null;
  check(".rox: nama jadi .rox", sub && sub.files.rox && sub.files.rox.name === "SK_SELAMA_2026.rox");
  check(".rox: SHA-256 sama dengan .roz asal", roxBuf && crypto.createHash("sha256").update(roxBuf).digest("hex") === ROZ_SHA);
  check(".rox: saiz 402017", roxBuf && roxBuf.length === 402017);

  console.log("== 7. Pautan muat turun fail terjana ==");
  const splA = document.querySelector('#adminList a[data-action="download"][data-kind="spl"]');
  const roxA = document.querySelector('#adminList a[data-action="download"][data-kind="rox"]');
  check("muat turun main.spl ialah <a> blob: + download", !!splA && splA.tagName === "A" && splA.getAttribute("href").startsWith("blob:") && splA.getAttribute("download") === "main.spl");
  check("muat turun .rox ialah <a> blob: + download", !!roxA && roxA.tagName === "A" && roxA.getAttribute("href").startsWith("blob:") && roxA.getAttribute("download") === "SK_SELAMA_2026.rox");
  check("pautan 'Open in new tab' wujud untuk main.spl", !!document.querySelector('#adminList a[data-action="open"][data-kind="spl"]'));
  check("pautan 'Open in new tab' wujud untuk .rox", !!document.querySelector('#adminList a[data-action="open"][data-kind="rox"]'));
  check("'Open in new tab' main.spl guna URL blob: yang sama", document.querySelector('#adminList a[data-action="open"][data-kind="spl"]').getAttribute("href") === splA.getAttribute("href"));
  const revokedBefore = registry.revoked.length;
  splA.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(50);
  check("ketik muat turun main.spl: toast 'Memuat turun…'", txt(document, "#toast").includes("Memuat turun main.spl"));
  roxA.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(50);
  check("ketik muat turun .rox: toast 'Memuat turun…'", txt(document, "#toast").includes("Memuat turun SK_SELAMA_2026.rox"));
  check("ketik muat turun TIDAK tarik balik URL blob tersenarai", registry.revoked.length === revokedBefore);

  console.log("== 8. Refresh simulasi (JSDOM baharu, IndexedDB sama) ==");
  const dom2 = makeDom();
  await sleep(400);
  const rows3 = await dom2.window.dbAll();
  check("selepas refresh: 1 permohonan dipulihkan", rows3.length === 1);
  check("selepas refresh: status kekal Sedia", rows3[0] && rows3[0].status === "ready");
  const splBuf2 = rows3[0] && rows3[0].files.spl ? Buffer.from(await rows3[0].files.spl.arrayBuffer()) : null;
  check("selepas refresh: main.spl masih tahun 3000", splBuf2 && splBuf2.readInt32LE(28) === 3000);
  const roxBuf2 = rows3[0] && rows3[0].files.rox ? Buffer.from(await rows3[0].files.rox.arrayBuffer()) : null;
  check("selepas refresh: .rox masih SHA sama", roxBuf2 && crypto.createHash("sha256").update(roxBuf2).digest("hex") === ROZ_SHA);
  dom2.window.go("my");
  dom2.document.getElementById("myCode").value = "KBA1008";
  await dom2.window.loadMine();
  await sleep(200);
  check("selepas refresh: My Submissions tunjuk Ready to download", txt(dom2.document, "#myList").includes("Ready to download"));
  check("selepas refresh: pautan <a> main.spl wujud", !!dom2.document.querySelector('#myList a[data-action="download"][data-kind="spl"]'));
  check("selepas refresh: pautan <a> .rox wujud", !!dom2.document.querySelector('#myList a[data-action="download"][data-kind="rox"]'));
  check("tiada ralat jsdom dalam sesi refresh", dom2.errors.length === 0);

  console.log("== 9. Validasi tahun 1900–9999 ==");
  dom2.window.go("admin");
  dom2.document.getElementById("adminPin").value = "202020";
  dom2.window.adminLogin();
  await sleep(200);
  dom2.document.getElementById("setYear").value = "1899";
  dom2.window.saveYear();
  check("tahun 1899 ditolak (mesej 1900–9999)", txt(dom2.document, "#yearMsg").includes("1900") && txt(dom2.document, "#yearMsg").includes("9999"));
  dom2.document.getElementById("setYear").value = "10000";
  dom2.window.saveYear();
  check("tahun 10000 ditolak", txt(dom2.document, "#yearMsg").includes("1900"));
  dom2.document.getElementById("setYear").value = "3000";
  dom2.window.saveYear();
  check("tahun 3000 diterima + disimpan", dom2.window.localStorage.getItem("ste_year") === "3000");

  console.log("== 10. Upload manual (.spl + .rox) masih berfungsi ==");
  dom2.window.go("submit");
  dom2.document.getElementById("fCode").value = "DEF5678";
  dom2.document.getElementById("fShort").value = "SKD";
  const roz2 = new dom2.window.File(["ROZ-KEDUA"], "def5678.roz", { type: "application/octet-stream" });
  dom2.window.setRoz(roz2);
  await dom2.window.submitRequest();
  await sleep(200);
  const rowsB = await dom2.window.dbAll();
  const sub2 = rowsB.find(s => s.code === "DEF5678");
  check("permohonan kedua disimpan", !!sub2);
  await dom2.window.renderAdmin();
  await sleep(200);
  const upBtn = dom2.document.querySelector('#adminList [data-action="upload"][data-id="' + sub2.id + '"]');
  upBtn.dispatchEvent(new dom2.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(100);
  const spl2 = new dom2.window.File(["SPL-DATA"], "main.spl", { type: "application/octet-stream" });
  const rox2 = new dom2.window.File(["ROX-DATA"], "def5678.rox", { type: "application/octet-stream" });
  const inSpl = dom2.document.getElementById("upSpl-" + sub2.id);
  const inRox = dom2.document.getElementById("upRox-" + sub2.id);
  Object.defineProperty(inSpl, "files", { value: [spl2] });
  Object.defineProperty(inRox, "files", { value: [rox2] });
  inSpl.dispatchEvent(new dom2.window.Event("change", { bubbles: true }));
  inRox.dispatchEvent(new dom2.window.Event("change", { bubbles: true }));
  const saveBtn = dom2.document.querySelector('#adminList [data-action="save-upload"][data-id="' + sub2.id + '"]');
  saveBtn.dispatchEvent(new dom2.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(300);
  const rowsC = await dom2.window.dbAll();
  const sub2b = rowsC.find(s => s.id === sub2.id);
  check("upload manual: status jadi Sedia", sub2b && sub2b.status === "ready");
  check("upload manual: main.spl disimpan", sub2b && sub2b.files.spl && sub2b.files.spl.size === 8);
  check("upload manual: .rox disimpan", sub2b && sub2b.files.rox && sub2b.files.rox.name === "def5678.rox");

  console.log("== 11. Validasi lain ==");
  dom2.window.go("submit");
  dom2.document.getElementById("fCode").value = "XYZ9999";
  dom2.document.getElementById("fShort").value = "SKX";
  dom2.window.clearRoz();
  await dom2.window.submitRequest();
  check("hantar tanpa .roz ditolak dengan mesej", txt(dom2.document, "#submitMsg").includes("upload your .roz"));
  const bad = new dom2.window.File(["x"], "bukanroz.txt", { type: "text/plain" });
  dom2.window.setRoz(bad);
  check("fail bukan .roz ditolak", txt(dom2.document, "#submitMsg").includes("Only *.roz"));

  console.log("== 12. v4.1: tahun semasa dikesan automatik ==");
  const CY = new Date().getFullYear();
  const dom3 = makeDom();
  await sleep(400);
  check("dom baharu: medan tahun tunjuk tahun semasa (" + CY + ")", dom3.document.getElementById("setYear").value === String(CY));
  check("dom baharu: nota penjana sebut tahun semasa", txt(dom3.document, "#genNote").includes(String(CY)));
  check("dom baharu: tiada tahun tersimpan lagi", dom3.window.localStorage.getItem("ste_year") === null);
  check("butang 'Tahun semasa' wujud", !!dom3.document.querySelector('button[onclick="useCurrentYear()"]'));
  dom3.window.go("submit");
  dom3.document.getElementById("fCode").value = "CUR1234";
  dom3.document.getElementById("fShort").value = "SKC";
  const roz3 = new dom3.window.File([rozBuf], "SK_SELAMA_2026.roz", { type: "application/octet-stream" });
  dom3.window.setRoz(roz3);
  await dom3.window.submitRequest();
  await sleep(200);
  const rowsD = await dom3.window.dbAll();
  const sub3 = rowsD.find(s => s.code === "CUR1234");
  check("permohonan tahun-semasa disimpan", !!sub3);
  dom3.window.go("admin");
  dom3.document.getElementById("adminPin").value = "202020";
  dom3.window.adminLogin();
  await sleep(200);
  await dom3.window.renderAdmin();
  await sleep(200);
  const gen3 = dom3.document.querySelector('#adminList [data-action="generate"][data-id="' + sub3.id + '"]');
  check("butang Generate permohonan baharu wujud", !!gen3);
  gen3.dispatchEvent(new dom3.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  let ready3 = false;
  for (let i = 0; i < 40; i++) {
    await sleep(50);
    const rows = await dom3.window.dbAll();
    const s = rows.find(r => r.id === sub3.id);
    if (s && s.status === "ready") { ready3 = true; break; }
  }
  check("Generate tanpa sentuh tahun: status jadi Sedia", ready3);
  const rowsE = await dom3.window.dbAll();
  const sub3b = rowsE.find(s => s.id === sub3.id);
  const spl3 = sub3b && sub3b.files.spl ? Buffer.from(await sub3b.files.spl.arrayBuffer()) : null;
  check("Generate tanpa sentuh tahun: main.spl int32@28 == tahun semasa (" + CY + ")", spl3 && spl3.readInt32LE(28) === CY);
  dom3.document.getElementById("setYear").value = "3000";
  dom3.document.getElementById("setYear").dispatchEvent(new dom3.window.Event("change", { bubbles: true }));
  await sleep(50);
  check("override 3000 disimpan (atasi auto)", dom3.window.localStorage.getItem("ste_year") === "3000");
  dom3.window.useCurrentYear();
  await sleep(50);
  check("'Tahun semasa': medan kembali ke tahun semasa", dom3.document.getElementById("setYear").value === String(CY));
  check("'Tahun semasa': simpanan kembali ke tahun semasa", dom3.window.localStorage.getItem("ste_year") === String(CY));
  check("tiada ralat jsdom dalam sesi dom3", dom3.errors.length === 0);

  console.log("\nRalat jsdom (dom1):", errors.length ? errors : "tiada");
  console.log(`\nRINGKASAN: ${pass} lulus, ${fail} gagal`);
  process.exit(fail || errors.length || dom2.errors.length || dom3.errors.length ? 1 : 0);
})().catch(e => { console.error("Ujian ranap:", e); process.exit(1); });
