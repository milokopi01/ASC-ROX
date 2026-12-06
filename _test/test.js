/* Ujian index.html — School Timetable Extension v4.5 (GitHub Pages)
   Aliran: hantar .roz SEBENAR -> My Submissions (Menunggu) -> Admin PIN 202020 ->
   set tarikh mula 1 Dis 2028 -> tekan Generate TERUS (tiada ketikan lain) -> Sedia ->
   pautan <a> muat turun hidup -> refresh (JSDOM baharu, IndexedDB sama) ->
   kekal Sedia. Storan: IndexedDB (fake-indexeddb, dikongsi antara dua JSDOM).
   Jalankan: node _test/test.js */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execSync } = require("child_process");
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

/* Penghurai ZIP minimum (untuk semak struktur + CRC) — bebas dari kod app.
   Semakan CRC bebas sebenar dibuat oleh 'unzip -t' sistem (Info-ZIP). */
function parseZip(buf){
  if(buf.length < 22) return null;
  const eocdOff = buf.length - 22;
  if(buf.readUInt32LE(eocdOff) !== 0x06054b50) return null;
  const count = buf.readUInt16LE(eocdOff + 10);
  const cdOff = buf.readUInt32LE(eocdOff + 16);
  const entries = [];
  let off = cdOff;
  for(let i = 0; i < count; i++){
    if(buf.readUInt32LE(off) !== 0x02014b50) return null;
    const crc = buf.readUInt32LE(off + 16), csize = buf.readUInt32LE(off + 20), usize = buf.readUInt32LE(off + 24);
    const nlen = buf.readUInt16LE(off + 28), elen = buf.readUInt16LE(off + 30), clen = buf.readUInt16LE(off + 32);
    const lho = buf.readUInt32LE(off + 42);
    const name = buf.toString("utf8", off + 46, off + 46 + nlen);
    if(buf.readUInt32LE(lho) !== 0x04034b50) return null;
    const lnlen = buf.readUInt16LE(lho + 26), lelen = buf.readUInt16LE(lho + 28);
    const dataOff = lho + 30 + lnlen + lelen;
    entries.push({name, crc, csize, usize, data: buf.subarray(dataOff, dataOff + csize)});
    off += 46 + nlen + elen + clen;
  }
  return {count, entries};
}
function byteDiff(a, b){
  if(!a || !b || a.length !== b.length) return null;
  const d = [];
  for(let i = 0; i < a.length; i++) if(a[i] !== b[i]) d.push(i);
  return d;
}
function crc32test(bytes){
  let table = crc32test._t;
  if(!table){ table = crc32test._t = new Uint32Array(256); for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); table[n] = c >>> 0; } }
  let c = 0xFFFFFFFF;
  for(let i = 0; i < bytes.length; i++) c = (table[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8)) >>> 0;
  return (c ^ 0xFFFFFFFF) >>> 0;
}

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
  await sleep(50);
  const genBtnAfter = document.querySelector('#adminList [data-action="generate"]');
  check("medan tarikh 'change' TIDAK bina semula senarai (nod butang sama)", genBtnAfter === genBtnBefore);
  check("nota penjana sebut tempoh Dis 2028 – Nov 2029", txt(document, "#genNote").includes("Dec 2028") && txt(document, "#genNote").includes("Nov 2029"));
  check("tiada lagi medan Tarikh Akhir (setEnd dibuang, v4.4)", document.getElementById("setEnd") === null);
  check("paparan akhir automatik: 30 Nov 2029", txt(document, "#endDisplay").includes("30 Nov 2029"));
  check("status templat tunjuk tarikh asal 1993", txt(document, "#tplStatus").includes("1993"));
  check("tarikh mula disimpan", window.localStorage.getItem("ste_start") === "2028-12-01");
  check("tarikh akhir disimpan (auto mula+364)", window.localStorage.getItem("ste_end") === "2029-11-30");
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
  check(".rox: label tahun #1167 jadi 2028 (v4.5)", sub && sub.files.rox && (await window.roxYearLabel(sub.files.rox)) === "2028");
  check(".rox: hanya 1 bait berubah dari .roz asal (digit akhir label tahun)", roxBuf && (() => { const d = byteDiff(roxBuf, rozBuf); return d && d.length === 1 && d[0] === 355474; })());
  check(".rox: 4 bait itu eja '2028'", roxBuf && roxBuf.slice(355471, 355475).toString() === "2028");
  check(".rox: saiz 402017", roxBuf && roxBuf.length === 402017);
  const zipBuf = sub && sub.files.zip ? Buffer.from(await sub.files.zip.arrayBuffer()) : null;
  check("ZIP: fail zip disimpan", !!zipBuf && zipBuf.length > 0);
  check("ZIP: nama fail KBA1008_SKS_Extension.zip", sub && sub.files.zip && sub.files.zip.name === "KBA1008_SKS_Extension.zip");
  const zp = zipBuf ? parseZip(zipBuf) : null;
  check("ZIP: struktur sah (EOCD + 2 entri)", !!zp && zp.count === 2);
  check("ZIP: entri main.spl + SK_SELAMA_2026.rox", !!zp && zp.entries[0].name === "main.spl" && zp.entries[1].name === "SK_SELAMA_2026.rox");
  check("ZIP: CRC32 setiap entri sepadan", !!zp && zp.entries.every(e => crc32test(e.data) === e.crc));
  check("ZIP: .rox dalam ZIP label tahun 2028", !!zp && zp.entries[1].data.slice(355471, 355475).toString() === "2028");
  check("ZIP: .rox dalam ZIP hanya 1 bait berbeza dari .roz asal", !!zp && (() => { const d = byteDiff(zp.entries[1].data, rozBuf); return d && d.length === 1 && d[0] === 355474; })());
  check("ZIP: main.spl dalam ZIP kepala 1/12/2028", !!zp && zp.entries[0].data.readInt32LE(20) === 1 && zp.entries[0].data.readInt32LE(24) === 12 && zp.entries[0].data.readInt32LE(28) === 2028);
  let unzipOk = false, unzipRoxOk = false;
  if(zipBuf){
    fs.writeFileSync("/tmp/ste-test-extension.zip", zipBuf);
    try { const t = execSync("unzip -t /tmp/ste-test-extension.zip 2>&1", {encoding: "utf8"}); unzipOk = /No errors detected/.test(t); } catch(e){ unzipOk = false; }
    try { const r = execSync("unzip -p /tmp/ste-test-extension.zip SK_SELAMA_2026.rox 2>/dev/null"); const dd = byteDiff(r, rozBuf); unzipRoxOk = r.slice(355471, 355475).toString() === "2028" && dd && dd.length === 1 && dd[0] === 355474; } catch(e){ unzipRoxOk = false; }
  }
  check("ZIP: 'unzip -t' sistem sahkan OK (CRC bebas)", unzipOk);
  check("ZIP: 'unzip -p' .rox label 2028 + 1 bait berbeza (sistem bebas)", unzipRoxOk);

  console.log("== 7. Pautan muat turun fail terjana ==");
  const zipA = document.querySelector('#adminList a[data-action="download"][data-kind="zip"]');
  check("butang Muat Turun ZIP ialah <a> blob: + download", !!zipA && zipA.tagName === "A" && zipA.getAttribute("href").startsWith("blob:") && zipA.getAttribute("download") === "KBA1008_SKS_Extension.zip");
  check("pautan 'Open in new tab' wujud untuk ZIP", !!document.querySelector('#adminList a[data-action="open"][data-kind="zip"]'));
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
  zipA.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(50);
  check("ketik Muat Turun ZIP: toast 'Memuat turun…'", txt(document, "#toast").includes("Memuat turun KBA1008_SKS_Extension.zip"));

  console.log("== 8. Refresh simulasi (JSDOM baharu, IndexedDB sama) ==");
  const dom2 = makeDom();
  await sleep(400);
  const rows3 = await dom2.window.dbAll();
  check("selepas refresh: 1 permohonan dipulihkan", rows3.length === 1);
  check("selepas refresh: status kekal Sedia", rows3[0] && rows3[0].status === "ready");
  const splBuf2 = rows3[0] && rows3[0].files.spl ? Buffer.from(await rows3[0].files.spl.arrayBuffer()) : null;
  check("selepas refresh: main.spl masih 1/12/2028", splBuf2 && splBuf2.readInt32LE(20) === 1 && splBuf2.readInt32LE(24) === 12 && splBuf2.readInt32LE(28) === 2028);
  const roxBuf2 = rows3[0] && rows3[0].files.rox ? Buffer.from(await rows3[0].files.rox.arrayBuffer()) : null;
  check("selepas refresh: .rox label masih 2028", roxBuf2 && roxBuf2.slice(355471, 355475).toString() === "2028");
  dom2.window.go("my");
  dom2.document.getElementById("myCode").value = "KBA1008";
  await dom2.window.loadMine();
  await sleep(200);
  check("selepas refresh: My Submissions tunjuk Ready to download", txt(dom2.document, "#myList").includes("Ready to download"));
  check("selepas refresh: pautan <a> main.spl wujud", !!dom2.document.querySelector('#myList a[data-action="download"][data-kind="spl"]'));
  check("selepas refresh: pautan <a> .rox wujud", !!dom2.document.querySelector('#myList a[data-action="download"][data-kind="rox"]'));
  check("selepas refresh: ZIP masih ada", rows3[0] && rows3[0].files.zip && rows3[0].files.zip.name === "KBA1008_SKS_Extension.zip");
  check("selepas refresh: pautan ZIP wujud", !!dom2.document.querySelector('#myList a[data-action="download"][data-kind="zip"]'));
  check("tiada ralat jsdom dalam sesi refresh", dom2.errors.length === 0);

  console.log("== 9. v4.4: satu tarikh mula — akhir automatik (tiada validasi pasangan) ==");
  dom2.window.go("admin");
  dom2.document.getElementById("adminPin").value = "202020";
  dom2.window.adminLogin();
  await sleep(200);
  check("tiada lagi medan Tarikh Akhir (setEnd dibuang)", dom2.document.getElementById("setEnd") === null);
  dom2.document.getElementById("setStart").value = "2028-12-01";
  dom2.document.getElementById("setStart").dispatchEvent(new dom2.window.Event("change", { bubbles: true }));
  await sleep(50);
  check("tukar mula: akhir automatik jadi 30 Nov 2029", txt(dom2.document, "#endDisplay").includes("30 Nov 2029") && dom2.window.localStorage.getItem("ste_end") === "2029-11-30");
  dom2.document.getElementById("setStart").value = "";
  dom2.document.getElementById("setStart").dispatchEvent(new dom2.window.Event("change", { bubbles: true }));
  await sleep(50);
  check("mula kosong: medan kembali ke tarikh tersimpan", dom2.document.getElementById("setStart").value === "2028-12-01");
  dom2.window.saveStartDate();
  check("saveStartDate: tempoh disimpan + mesej", txt(dom2.document, "#dateMsg").includes("Relief period saved") && dom2.window.localStorage.getItem("ste_start") === "2028-12-01");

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
  const sellerBuf2 = fs.readFileSync(SELLER_SPL_PATH);
  const upBtn = dom2.document.querySelector('#adminList [data-action="upload"][data-id="' + sub2.id + '"]');
  upBtn.dispatchEvent(new dom2.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(100);
  const rox2 = new dom2.window.File(["ROX-DATA"], "def5678.rox", { type: "application/octet-stream" });
  // Percubaan 1: templat kosong sebagai .spl — MESTI ditolak (1993).
  const tplFile = new dom2.window.File([tplBuf], "main.spl", { type: "application/octet-stream" });
  let inSpl = dom2.document.getElementById("upSpl-" + sub2.id);
  let inRox = dom2.document.getElementById("upRox-" + sub2.id);
  Object.defineProperty(inSpl, "files", { value: [tplFile], configurable: true });
  Object.defineProperty(inRox, "files", { value: [rox2], configurable: true });
  inSpl.dispatchEvent(new dom2.window.Event("change", { bubbles: true }));
  inRox.dispatchEvent(new dom2.window.Event("change", { bubbles: true }));
  let saveBtn = dom2.document.querySelector('#adminList [data-action="save-upload"][data-id="' + sub2.id + '"]');
  saveBtn.dispatchEvent(new dom2.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(300);
  const upMsg1 = dom2.document.getElementById("upMsg-" + sub2.id);
  check("upload manual: templat kosong (1993) ditolak", !!upMsg1 && upMsg1.textContent.includes("templat kosong"));
  const rowsB1 = await dom2.window.dbAll();
  check("upload manual: ditolak — status kekal Menunggu", rowsB1.find(s => s.id === sub2.id).status === "wait");
  // Percubaan 2: main.spl penuh seller — diterima.
  upBtn.dispatchEvent(new dom2.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(100);
  const spl2 = new dom2.window.File([sellerBuf2], "main.spl", { type: "application/octet-stream" });
  inSpl = dom2.document.getElementById("upSpl-" + sub2.id);
  inRox = dom2.document.getElementById("upRox-" + sub2.id);
  Object.defineProperty(inSpl, "files", { value: [spl2], configurable: true });
  Object.defineProperty(inRox, "files", { value: [rox2], configurable: true });
  inSpl.dispatchEvent(new dom2.window.Event("change", { bubbles: true }));
  inRox.dispatchEvent(new dom2.window.Event("change", { bubbles: true }));
  saveBtn = dom2.document.querySelector('#adminList [data-action="save-upload"][data-id="' + sub2.id + '"]');
  saveBtn.dispatchEvent(new dom2.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(300);
  const rowsC = await dom2.window.dbAll();
  const sub2b = rowsC.find(s => s.id === sub2.id);
  check("upload manual: status jadi Sedia", sub2b && sub2b.status === "ready");
  check("upload manual: main.spl penuh disimpan (44304 bait)", sub2b && sub2b.files.spl && sub2b.files.spl.size === 44304);
  check("upload manual: .rox disimpan", sub2b && sub2b.files.rox && sub2b.files.rox.name === "def5678.rox");
  check("upload manual: ZIP dibina", sub2b && sub2b.files.zip && sub2b.files.zip.name === "DEF5678_SKD_Extension.zip");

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

  console.log("== 12. v4.4: satu tarikh mula — lalai hari ini, Generate tulis tarikh ke kepala ==");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const end364 = new Date(today); end364.setDate(end364.getDate() + 364);
  const dom3 = makeDom();
  await sleep(400);
  check("dom baharu: medan mula tunjuk hari ini (" + iso(today) + ")", dom3.document.getElementById("setStart").value === iso(today));
  check("dom baharu: paparan akhir automatik hari ini + 364 hari", txt(dom3.document, "#endDisplay").includes(iso(end364)));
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
  check("override: paparan akhir automatik 30 Nov 2029", txt(dom3.document, "#endDisplay").includes("30 Nov 2029"));
  dom3.window.resetDatesToday();
  await sleep(50);
  check("'Hari ini': medan mula kembali ke hari ini", dom3.document.getElementById("setStart").value === iso(today));
  check("'Hari ini': paparan akhir kembali ke hari ini + 364", txt(dom3.document, "#endDisplay").includes(iso(end364)));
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

  console.log("== 14. v4.4: ZIP unit + pengawal 1993 (inspectSpl / verifySplDates) ==");
  check("crc32('123456789') == 0xCBF43926 (nilai piawai)", window.crc32(Buffer.from("123456789")) === 0xCBF43926);
  const zSmall = await window.buildZip([
    {name: "a.txt", data: new window.Uint8Array([104, 105])},
    {name: "b.bin", data: new window.Uint8Array([0, 1, 2, 3])}
  ]);
  const zSmallBuf = Buffer.from(await zSmall.arrayBuffer());
  const zpSmall = parseZip(zSmallBuf);
  check("buildZip: 2 entri, nama betul", !!zpSmall && zpSmall.count === 2 && zpSmall.entries[0].name === "a.txt" && zpSmall.entries[1].name === "b.bin");
  check("buildZip: data pusingan penuh + CRC", !!zpSmall && zpSmall.entries[0].data.toString() === "hi" && zpSmall.entries[1].data.length === 4 && zpSmall.entries.every(e => crc32test(e.data) === e.crc));
  check("buildZip: saiz tepat (30+nama+data + 46+nama + 22)", !!zpSmall && zSmallBuf.length === (30 + 5 + 2) + (30 + 5 + 4) + (46 + 5) + (46 + 5) + 22);
  const tplFile14 = new window.File([tplBuf], "main.spl", { type: "application/octet-stream" });
  const tplInfo = await window.inspectSpl(tplFile14);
  check("inspectSpl: templat kosong dikesan (1/1/1993)", tplInfo && tplInfo.ok === true && tplInfo.isTemplate === true && tplInfo.year === 1993);
  const sellerFile = new window.File([sellerSpl], "main.spl", { type: "application/octet-stream" });
  const sellerInfo = await window.inspectSpl(sellerFile);
  check("inspectSpl: fail penuh seller BUKAN templat (1/12/2026)", sellerInfo && sellerInfo.ok === true && sellerInfo.isTemplate === false && sellerInfo.year === 2026);
  check("verifySplDates: fail janaan 1/12/2028 SAH", await window.verifySplDates(sub.files.spl, new window.Date(2028, 11, 1)) === true);
  check("verifySplDates: templat 1993 TIDAK SAH untuk 7/12/2026", await window.verifySplDates(tplFile14, new window.Date(2026, 11, 7)) === false);
  check("zipFileName: KBA1008_SKS_Extension.zip", window.zipFileName({code: "KBA1008", shortName: "SKS"}) === "KBA1008_SKS_Extension.zip");
  check("findRoxYearLabel: offset digit tahun fail sebenar 355471", window.findRoxYearLabel(new window.Uint8Array(rozBuf)) === 355471);
  const r2028 = window.applyRoxYear(new window.Uint8Array(rozBuf), 2028);
  check("applyRoxYear: label ditukar (changed=true)", r2028.changed === true);
  check("applyRoxYear: hanya 1 bait berbeza (digit akhir)", (() => { const d = byteDiff(Buffer.from(r2028.bytes), rozBuf); return d && d.length === 1 && d[0] === 355474; })());
  check("applyRoxYear: 4 bait itu eja '2028'", Buffer.from(r2028.bytes).slice(355471, 355475).toString() === "2028");
  const rNoMarker = window.applyRoxYear(new window.Uint8Array([1, 2, 3, 4]), 2028);
  check("applyRoxYear: tanpa penanda #1167 — tidak diubah", rNoMarker.changed === false && rNoMarker.bytes.length === 4);
  const noDigit = new window.Uint8Array([0x05, 0x23, 0x31, 0x31, 0x36, 0x37, 0x04, 0x41, 0x42, 0x43, 0x44]);
  check("applyRoxYear: nilai bukan digit — tidak diubah", window.applyRoxYear(noDigit, 2028).changed === false);
  const rozFile14 = new window.File([rozBuf], "SK_SELAMA_2026.roz", { type: "application/octet-stream" });
  check("roxYearLabel: fail .roz asal baca '2026'", (await window.roxYearLabel(rozFile14)) === "2026");
  check("roxYearLabel: fail .rox janaan baca '2028'", (await window.roxYearLabel(sub.files.rox)) === "2028");
  check("verifyRoxYear: .rox janaan SAH untuk 2028", (await window.verifyRoxYear(sub.files.rox, 2028)) === true);
  check("verifyRoxYear: .rox janaan TIDAK SAH untuk 2027", (await window.verifyRoxYear(sub.files.rox, 2027)) === false);

  console.log("\nRalat jsdom (dom1):", errors.length ? errors : "tiada");
  console.log(`\nRINGKASAN: ${pass} lulus, ${fail} gagal`);
  process.exit(fail || errors.length || dom2.errors.length || dom3.errors.length || dom4.errors.length ? 1 : 0);
})().catch(e => { console.error("Ujian ranap:", e); process.exit(1); });
