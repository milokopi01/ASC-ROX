/* Ujian index.html — School Timetable Extension v4.2 (GitHub Pages)
   Aliran: hantar .roz SEBENAR -> My Submissions (Menunggu) -> Admin PIN 202020 ->
   set tarikh mula 1 Dis 2028 -> tekan Generate TERUS (tiada ketikan lain) -> Sedia ->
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
const SELLER_SPL_PATH = "/home/hatch/workspace/extension-sk-selama-2099/main-2026-ASAL.spl";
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

  console.log("== 5. Ketik Generate TERUS selepas set tarikh 1 Dis 2028 (uji pepijat ditelan) ==");
  const genBtnBefore = document.querySelector('#adminList [data-action="generate"]');
  check("butang Generate wujud (data-action, bukan onclick)", !!genBtnBefore);
  document.getElementById("setStart").value = "2028-12-01";
  document.getElementById("setStart").dispatchEvent(new window.Event("change", { bubbles: true }));
  document.getElementById("setEnd").value = "2029-11-30";
  document.getElementById("setEnd").dispatchEvent(new window.Event("change", { bubbles: true }));
  await sleep(50);
  const genBtnAfter = document.querySelector('#adminList [data-action="generate"]');
  check("medan tarikh 'change' TIDAK bina semula senarai (nod butang sama)", genBtnAfter === genBtnBefore);
  check("nota penjana sebut tempoh Dis 2028 – Nov 2029", txt(document, "#genNote").includes("Dec 2028") && txt(document, "#genNote").includes("Nov 2029"));
  check("tarikh mula disimpan", window.localStorage.getItem("ste_start") === "2028-12-01");
  check("tarikh akhir disimpan", window.localStorage.getItem("ste_end") === "2029-11-30");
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
  check("main.spl: int32@20 == 1 (hari mula)", splBuf && splBuf.readInt32LE(20) === 1);
  check("main.spl: int32@24 == 12 (bulan mula)", splBuf && splBuf.readInt32LE(24) === 12);
  check("main.spl: int32@28 == 2028 (tahun mula)", splBuf && splBuf.readInt32LE(28) === 2028);
  check("main.spl: kepala 149/365 kekal", splBuf && splBuf.readInt32LE(0) === 149 && splBuf.readInt32LE(4) === 365);
  check("main.spl: hanya bait 24, 28 berubah dari templat", splBuf && (() => { const d = []; for (let i = 0; i < tplBuf.length; i++) if (tplBuf[i] !== splBuf[i]) d.push(i); return d.length === 2 && d[0] === 24 && d[1] === 28; })());
  check("permohonan simpan tarikh mula/akhir", sub && sub.startDate === "2028-12-01" && sub.endDate === "2029-11-30");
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
  check("selepas refresh: main.spl masih 1/12/2028", splBuf2 && splBuf2.readInt32LE(20) === 1 && splBuf2.readInt32LE(24) === 12 && splBuf2.readInt32LE(28) === 2028);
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

  console.log("== 9. Validasi tarikh mula/akhir ==");
  dom2.window.go("admin");
  dom2.document.getElementById("adminPin").value = "202020";
  dom2.window.adminLogin();
  await sleep(200);
  dom2.document.getElementById("setStart").value = "2028-12-01";
  dom2.document.getElementById("setEnd").value = "2028-11-30";
  dom2.window.saveDates();
  check("tarikh akhir sebelum mula ditolak", txt(dom2.document, "#dateMsg").includes("on or after"));
  dom2.document.getElementById("setStart").value = "2026-12-01";
  dom2.document.getElementById("setEnd").value = "2027-12-02";
  dom2.window.saveDates();
  check("tempoh 366 hari (>365) ditolak", txt(dom2.document, "#dateMsg").includes("365 days"));
  dom2.document.getElementById("setStart").value = "2028-12-01";
  dom2.document.getElementById("setEnd").value = "2029-11-30";
  dom2.window.saveDates();
  check("tempoh 1 Dis 2028 – 30 Nov 2029 (364 hari) diterima + disimpan", dom2.window.localStorage.getItem("ste_start") === "2028-12-01" && dom2.window.localStorage.getItem("ste_end") === "2029-11-30");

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

  console.log("== 12. v4.2: tarikh mula/akhir — lalai hari ini, Generate tulis tarikh ke kepala ==");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const end364 = new Date(today); end364.setDate(end364.getDate() + 364);
  const dom3 = makeDom();
  await sleep(400);
  check("dom baharu: medan mula tunjuk hari ini (" + iso(today) + ")", dom3.document.getElementById("setStart").value === iso(today));
  check("dom baharu: medan akhir tunjuk hari ini + 364 hari", dom3.document.getElementById("setEnd").value === iso(end364));
  check("dom baharu: nota penjana sebut tempoh lalai", txt(dom3.document, "#genNote").includes("Dec " + today.getFullYear()));
  check("dom baharu: tiada tarikh tersimpan lagi", dom3.window.localStorage.getItem("ste_start") === null && dom3.window.localStorage.getItem("ste_end") === null);
  check("butang 'Hari ini' wujud", !!dom3.document.querySelector('button[onclick="resetDatesToday()"]'));
  dom3.window.go("submit");
  dom3.document.getElementById("fCode").value = "CUR1234";
  dom3.document.getElementById("fShort").value = "SKC";
  const roz3 = new dom3.window.File([rozBuf], "SK_SELAMA_2026.roz", { type: "application/octet-stream" });
  dom3.window.setRoz(roz3);
  await dom3.window.submitRequest();
  await sleep(200);
  const rowsD = await dom3.window.dbAll();
  const sub3 = rowsD.find(s => s.code === "CUR1234");
  check("permohonan tarikh-lalai disimpan", !!sub3);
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
  check("Generate tanpa sentuh tarikh: status jadi Sedia", ready3);
  const rowsE = await dom3.window.dbAll();
  const sub3b = rowsE.find(s => s.id === sub3.id);
  const spl3 = sub3b && sub3b.files.spl ? Buffer.from(await sub3b.files.spl.arrayBuffer()) : null;
  check("Generate tanpa sentuh tarikh: main.spl tulis hari ini (hari/bulan/tahun)", spl3 && spl3.readInt32LE(20) === today.getDate() && spl3.readInt32LE(24) === today.getMonth() + 1 && spl3.readInt32LE(28) === today.getFullYear());
  check("Generate tanpa sentuh tarikh: permohonan simpan tempoh lalai", sub3b && sub3b.startDate === iso(today) && sub3b.endDate === iso(end364));
  dom3.document.getElementById("setStart").value = "2028-12-01";
  dom3.document.getElementById("setStart").dispatchEvent(new dom3.window.Event("change", { bubbles: true }));
  await sleep(50);
  check("override tarikh mula 2028-12-01 disimpan (atasi lalai)", dom3.window.localStorage.getItem("ste_start") === "2028-12-01");
  dom3.window.resetDatesToday();
  await sleep(50);
  check("'Hari ini': medan mula kembali ke hari ini", dom3.document.getElementById("setStart").value === iso(today));
  check("'Hari ini': simpanan kembali ke hari ini", dom3.window.localStorage.getItem("ste_start") === iso(today));
  check("tiada ralat jsdom dalam sesi dom3", dom3.errors.length === 0);

  console.log("== 13. Templat tersuai: main.spl PENUH seller -> Generate hasilkan fail penuh ==");
  const sellerSpl = fs.readFileSync(SELLER_SPL_PATH);
  const dom4 = makeDom();
  await sleep(400);
  dom4.window.localStorage.setItem("ste_tpl", sellerSpl.toString("base64"));
  dom4.window.go("submit");
  dom4.document.getElementById("fCode").value = "KBA1008";
  dom4.document.getElementById("fShort").value = "SKS";
  const roz4 = new dom4.window.File([rozBuf], "SK_SELAMA_2026.roz", { type: "application/octet-stream" });
  dom4.window.setRoz(roz4);
  await dom4.window.submitRequest();
  await sleep(200);
  dom4.window.go("admin");
  dom4.document.getElementById("adminPin").value = "202020";
  dom4.window.adminLogin();
  await sleep(200);
  dom4.document.getElementById("setStart").value = "2028-12-01";
  dom4.document.getElementById("setStart").dispatchEvent(new dom4.window.Event("change", { bubbles: true }));
  dom4.document.getElementById("setEnd").value = "2029-11-30";
  dom4.document.getElementById("setEnd").dispatchEvent(new dom4.window.Event("change", { bubbles: true }));
  await sleep(50);
  await dom4.window.renderAdmin();
  await sleep(200);
  const rowsF = await dom4.window.dbAll();
  const sub4 = rowsF.find(s => s.code === "KBA1008" && s.status === "wait");
  check("permohonan templat-penuh disimpan", !!sub4);
  const gen4 = dom4.document.querySelector('#adminList [data-action="generate"][data-id="' + sub4.id + '"]');
  check("butang Generate (templat penuh) wujud", !!gen4);
  gen4.dispatchEvent(new dom4.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  let ready4 = false;
  for (let i = 0; i < 40; i++) {
    await sleep(50);
    const rows = await dom4.window.dbAll();
    const s = rows.find(r => r.id === sub4.id);
    if (s && s.status === "ready") { ready4 = true; break; }
  }
  check("Generate (templat penuh): status jadi Sedia", ready4);
  const rowsG = await dom4.window.dbAll();
  const sub4b = rowsG.find(s => s.id === sub4.id);
  const spl4 = sub4b && sub4b.files.spl ? Buffer.from(await sub4b.files.spl.arrayBuffer()) : null;
  check("Generate (templat penuh): main.spl 44304 bait (fail penuh, bukan templat kosong)", spl4 && spl4.length === 44304);
  check("Generate (templat penuh): masih ada data jadual (SK SELAMA)", spl4 && spl4.includes(Buffer.from("SK SELAMA")));
  check("Generate (templat penuh): int32@20==1, @24==12, @28==2028", spl4 && spl4.readInt32LE(20) === 1 && spl4.readInt32LE(24) === 12 && spl4.readInt32LE(28) === 2028);
  check("tiada ralat jsdom dalam sesi dom4", dom4.errors.length === 0);

  console.log("\nRalat jsdom (dom1):", errors.length ? errors : "tiada");
  console.log(`\nRINGKASAN: ${pass} lulus, ${fail} gagal`);
  process.exit(fail || errors.length || dom2.errors.length || dom3.errors.length || dom4.errors.length ? 1 : 0);
})().catch(e => { console.error("Ujian ranap:", e); process.exit(1); });
