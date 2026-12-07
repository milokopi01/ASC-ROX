/* Ujian index.html — School Timetable Extension v4.11 (GitHub Pages)
   Aliran: hantar .roz SEBENAR -> My Submissions (Menunggu) -> Admin PIN 202020 ->
   set tarikh mula 1 Dis 2028 -> tekan Generate TERUS (tiada ketikan lain) -> Sedia ->
   pautan <a> muat turun hidup -> refresh (JSDOM baharu, IndexedDB sama) ->
   kekal Sedia. v4.9: Generate BINA main.spl PENUH dari .roz dahulu (penjana .roz->.spl,
   Mod A/B); laluan templat hanya sandaran bila penjana gagal. v4.10: ekor Mod B
   diperbetulkan ke ekor PENUH templat kosong (blank[307:]) — v4.9 guna laporan
   sahaja (blank[1761:]) dan aSc kata "substitution data were damaged". Storan:
   IndexedDB (fake-indexeddb, dikongsi antara dua JSDOM).
   Jalankan: node _test/test.js */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execSync } = require("child_process");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/dt-test-node/node_modules/jsdom");
const FDBFactory = require("/home/hatch/workspace/dt-test-node/node_modules/fake-indexeddb/lib/FDBFactory");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const ROZ_PATH = "/home/hatch/workspace/extension-sk-selama-2027/SK_SELAMA_2026_ASAL.roz";
const JUN_ROZ_PATH = "/home/hatch/workspace/user/files/SK_SELAMA_JUN_MASUK_7.40_rehat_20_kosong.roz";
const WORKING_SPL_PATH = "/home/hatch/workspace/user/files/main-d0ecc4ad.spl";
const SELLER_SPL_PATH = "/home/hatch/workspace/extension-sk-selama-2099/main-2026-ASAL.spl";
const rozBuf = fs.readFileSync(ROZ_PATH);
const junRozBuf = fs.readFileSync(JUN_ROZ_PATH);
const workingSplBuf = fs.readFileSync(WORKING_SPL_PATH);
const ROZ_SHA = crypto.createHash("sha256").update(rozBuf).digest("hex");
const EXPECTED_TPL_SHA = "e78a0c03934c0a9fdf946cc1c3a5dc0f00400427a5456c6479a78b306a02325d";
const STORED_ROX_NAME = "1796574773_SK SELAMA 2026.rox";
const STORED_ROZ_NAME = "SK SELAMA 2026.roz";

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
function makeDom(htmlOverride) {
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
  const dom = new JSDOM(htmlOverride || html, {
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
  check("templat 16781 bait (kosong, neutral — sesuai semua sekolah)", tplBuf.length === 16781);
  check("templat SHA-256 tidak berubah", crypto.createHash("sha256").update(tplBuf).digest("hex") === EXPECTED_TPL_SHA);
  check("templat TIADA data sekolah (bukan fail SK SELAMA)", !tplBuf.includes(Buffer.from("SK SELAMA")));
  check("templat tarikh asal 1/1/1993", tplBuf.readInt32LE(20) === 1 && tplBuf.readInt32LE(24) === 1 && tplBuf.readInt32LE(28) === 1993);
  check("templat kepala 149/365, int32@8 == 289", tplBuf.readInt32LE(0) === 149 && tplBuf.readInt32LE(4) === 365 && tplBuf.readInt32LE(8) === 289);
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
  check("status templat tunjuk tarikh asal 1993 (kosong, neutral)", txt(document, "#tplStatus").includes("1993"));
  check("status templat sebut 'neutral'", txt(document, "#tplStatus").includes("neutral"));
  check("pustaka templat kosong pada mula", txt(document, "#tplList").includes("Belum ada templat"));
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

  console.log("== 6. Fail terjana — bait tepat (v4.11: nama fail tersimpan ikut format seller) ==");
  const rows2 = await window.dbAll();
  const sub = rows2[0];
  const splBuf = sub && sub.files.spl ? Buffer.from(await sub.files.spl.arrayBuffer()) : null;
  const roxName6 = sub && sub.files.rox ? sub.files.rox.name : "";
  const ts6 = /^\d+/.exec(roxName6) ? +/^\d+/.exec(roxName6)[0] : 0;
  check("main.spl: saiz 44304 (penjana Mod A v4.11: nama seller 29+18 aksara)", splBuf && splBuf.length === 44304);
  check("main.spl: int32@8 == 6 (penjana)", splBuf && splBuf.readInt32LE(8) === 6);
  check("main.spl: ADA data sekolah (nama guru SITI NOR — fail penuh, bukan kosong)", splBuf && splBuf.includes(Buffer.from("SITI NOR")));
  check("main.spl: int32@20 == 1 (hari mula)", splBuf && splBuf.readInt32LE(20) === 1);
  check("main.spl: int32@24 == 12 (bulan mula)", splBuf && splBuf.readInt32LE(24) === 12);
  check("main.spl: int32@28 == 2028 (tahun mula)", splBuf && splBuf.readInt32LE(28) === 2028);
  check("main.spl: kepala 149/365 kekal", splBuf && splBuf.readInt32LE(0) === 149 && splBuf.readInt32LE(4) === 365);
  check("main.spl: sama dengan keluaran penjana (Mod A, 1/12/2028, cap masa sama)", splBuf && ts6 > 0 && (() => { const g = window.buildSplFromRoz(new window.Uint8Array(rozBuf), "SK_SELAMA_2026.roz", 1, 12, 2028, window.getSellerRef(), ts6); return Buffer.from(g.splBytes).equals(splBuf); })());
  check("main.spl: nama .roz tersimpan format seller 'SK SELAMA 2028.roz'", splBuf && splBuf.includes(Buffer.from("SK SELAMA 2028.roz")));
  check("main.spl: nama .rox tersimpan format seller '<capmasa>_SK SELAMA 2028.rox'", splBuf && splBuf.includes(Buffer.from(roxName6)));
  check("permohonan simpan tarikh mula/akhir", sub && sub.startDate === "2028-12-01" && sub.endDate === "2029-11-30");
  const roxBuf = sub && sub.files.rox ? Buffer.from(await sub.files.rox.arrayBuffer()) : null;
  check(".rox: nama format seller '<capmasa>_SK SELAMA 2028.rox'", sub && sub.files.rox && /^\d{10}_SK SELAMA 2028\.rox$/.test(sub.files.rox.name));
  check("permohonan TIADA amaran templat (penjana berjaya bina fail penuh)", sub && sub.templateWarning === false);
  check("kad permohonan TIADA amaran 'templat kosong'", !txt(document, "#adminList").includes("templat kosong"));
  check("toast sebut 'dibina dari .roz'", txt(document, "#toast").includes("dibina dari .roz"));
  check(".rox: label tahun #1167 jadi 2028 (v4.5)", sub && sub.files.rox && (await window.roxYearLabel(sub.files.rox)) === "2028");
  check(".rox: hanya 1 bait berubah dari .roz asal (digit akhir label tahun)", roxBuf && (() => { const d = byteDiff(roxBuf, rozBuf); return d && d.length === 1 && d[0] === 355474; })());
  check(".rox: 4 bait itu eja '2028'", roxBuf && roxBuf.slice(355471, 355475).toString() === "2028");
  check(".rox: saiz 402017", roxBuf && roxBuf.length === 402017);
  const zipBuf = sub && sub.files.zip ? Buffer.from(await sub.files.zip.arrayBuffer()) : null;
  check("ZIP: fail zip disimpan", !!zipBuf && zipBuf.length > 0);
  check("ZIP: nama fail KBA1008_SKS_Extension.zip", sub && sub.files.zip && sub.files.zip.name === "KBA1008_SKS_Extension.zip");
  const zp = zipBuf ? parseZip(zipBuf) : null;
  check("ZIP: struktur sah (EOCD + 2 entri)", !!zp && zp.count === 2);
  check("ZIP: entri main.spl + <capmasa>_SK SELAMA 2028.rox", !!zp && zp.entries[0].name === "main.spl" && zp.entries[1].name === roxName6);
  check("ZIP: CRC32 setiap entri sepadan", !!zp && zp.entries.every(e => crc32test(e.data) === e.crc));
  check("ZIP: .rox dalam ZIP label tahun 2028", !!zp && zp.entries[1].data.slice(355471, 355475).toString() === "2028");
  check("ZIP: .rox dalam ZIP hanya 1 bait berbeza dari .roz asal", !!zp && (() => { const d = byteDiff(zp.entries[1].data, rozBuf); return d && d.length === 1 && d[0] === 355474; })());
  check("ZIP: main.spl dalam ZIP kepala 1/12/2028", !!zp && zp.entries[0].data.readInt32LE(20) === 1 && zp.entries[0].data.readInt32LE(24) === 12 && zp.entries[0].data.readInt32LE(28) === 2028);
  let unzipOk = false, unzipRoxOk = false;
  if(zipBuf){
    fs.writeFileSync("/tmp/ste-test-extension.zip", zipBuf);
    try { const t = execSync("unzip -t /tmp/ste-test-extension.zip 2>&1", {encoding: "utf8"}); unzipOk = /No errors detected/.test(t); } catch(e){ unzipOk = false; }
    try { const r = execSync("unzip -p /tmp/ste-test-extension.zip " + JSON.stringify(roxName6) + " 2>/dev/null"); const dd = byteDiff(r, rozBuf); unzipRoxOk = r.slice(355471, 355475).toString() === "2028" && dd && dd.length === 1 && dd[0] === 355474; } catch(e){ unzipRoxOk = false; }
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
  check("muat turun .rox ialah <a> blob: + download", !!roxA && roxA.tagName === "A" && roxA.getAttribute("href").startsWith("blob:") && roxA.getAttribute("download") === roxName6);
  check("pautan 'Open in new tab' wujud untuk main.spl", !!document.querySelector('#adminList a[data-action="open"][data-kind="spl"]'));
  check("pautan 'Open in new tab' wujud untuk .rox", !!document.querySelector('#adminList a[data-action="open"][data-kind="rox"]'));
  check("'Open in new tab' main.spl guna URL blob: yang sama", document.querySelector('#adminList a[data-action="open"][data-kind="spl"]').getAttribute("href") === splA.getAttribute("href"));
  const revokedBefore = registry.revoked.length;
  splA.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(50);
  check("ketik muat turun main.spl: toast 'Memuat turun…'", txt(document, "#toast").includes("Memuat turun main.spl"));
  roxA.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  await sleep(50);
  check("ketik muat turun .rox: toast 'Memuat turun…'", txt(document, "#toast").includes("Memuat turun " + roxName6));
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
  check("selepas refresh: TIADA amaran templat (penjana berjaya)", rows3[0] && rows3[0].templateWarning === false);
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

  console.log("== 13. v4.7: Pustaka templat — daftar main.spl PENUH seller -> Generate fail penuh ==");
  const sellerSpl = fs.readFileSync(SELLER_SPL_PATH);
  const dom4 = makeDom();
  await sleep(400);
  const tpl13 = await dom4.window.registerTemplate(new dom4.window.File([sellerSpl], "main.spl", { type: "application/octet-stream" }));
  check("daftar templat: kunci 'skselama2026'", tpl13 && tpl13.key === "skselama2026");
  check("daftar templat: rozName 'SK SELAMA 2026.roz'", tpl13 && tpl13.rozName === STORED_ROZ_NAME);
  check("daftar templat: roxName tersimpan", tpl13 && tpl13.roxName === STORED_ROX_NAME);
  check("pustaka: 1 templat didaftarkan", (await dom4.window.tplAll()).length === 1);
  await dom4.window.renderTplList();
  await sleep(100);
  check("Settings: senarai templat tunjuk SK SELAMA", txt(dom4.document, "#tplList").includes("SK SELAMA 2026.roz"));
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
  check("Generate (v4.11 — penjana dahulu, bukan templat): main.spl 44304 bait (fail penuh dibina dari .roz)", spl4 && spl4.length === 44304);
  check("Generate (pustaka): masih ada data jadual (nama guru SITI NOR)", spl4 && spl4.includes(Buffer.from("SITI NOR")));
  check("Generate (v4.11): int32@8 == 6 (penjana, bukan 34 templat pustaka)", spl4 && spl4.readInt32LE(8) === 6);
  check("Generate (pustaka): int32@20==1, @24==12, @28==2028", spl4 && spl4.readInt32LE(20) === 1 && spl4.readInt32LE(24) === 12 && spl4.readInt32LE(28) === 2028);
  check("Generate (v4.11): .rox nama format seller '<capmasa>_SK SELAMA 2028.rox'", sub4b && sub4b.files.rox && /^\d{10}_SK SELAMA 2028\.rox$/.test(sub4b.files.rox.name));
  check("Generate (pustaka): tiada amaran templat", sub4b && sub4b.templateWarning === false);
  const card4 = dom4.document.querySelector('#adminList [data-action="generate"][data-id="' + sub4.id + '"]').closest(".sub-item");
  check("Generate (pustaka): kad permohonan ini tiada amaran 'templat kosong'", card4 && !card4.textContent.includes("templat kosong"));
  await dom4.window.tplDelete(tpl13.key);
  check("padam templat: pustaka kembali kosong", (await dom4.window.tplAll()).length === 0);
  check("tiada ralat jsdom dalam sesi dom4", dom4.errors.length === 0);

  console.log("== 14. v4.7: ZIP unit + pengawal 1993 + pemilihan templat (pustaka) ==");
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
  check("templateRozName(fail penuh seller): 'SK SELAMA 2026.roz'", window.templateRozName(new window.Uint8Array(sellerSpl)) === STORED_ROZ_NAME);
  check("templateRoxName(fail penuh seller): nama .rox tersimpan", window.templateRoxName(new window.Uint8Array(sellerSpl)) === STORED_ROX_NAME);
  check("templateMatchesRoz: 'SK_SELAMA_2026.roz' sepadan", window.templateMatchesRoz(new window.Uint8Array(sellerSpl), "SK_SELAMA_2026.roz") === true);
  check("templateMatchesRoz: '1796574773_SK SELAMA 2026.roz' sepadan (awalan cap masa)", window.templateMatchesRoz(new window.Uint8Array(sellerSpl), "1796574773_SK SELAMA 2026.roz") === true);
  check("templateMatchesRoz: 'SMK LAIN 2026.roz' TIDAK sepadan", window.templateMatchesRoz(new window.Uint8Array(sellerSpl), "SMK LAIN 2026.roz") === false);
  check("templateMatchesRoz: templat kosong terima mana-mana sekolah", window.templateMatchesRoz(new window.Uint8Array(tplBuf), "SMK LAIN 2026.roz") === true);
  const selA = await window.selectTemplateBytes("SK_SELAMA_2026.roz");
  check("selectTemplateBytes (pustaka kosong): SK SELAMA -> builtin, tidak sepadan", selA && selA.source === "builtin" && selA.matched === false);
  const selB = await window.selectTemplateBytes("SMK LAIN 2026.roz");
  check("selectTemplateBytes (pustaka kosong): sekolah lain -> builtin, tidak sepadan", selB && selB.source === "builtin" && selB.matched === false);
  const tpl14 = await window.registerTemplate(new window.File([sellerSpl], "main.spl", { type: "application/octet-stream" }));
  check("registerTemplate: kunci 'skselama2026'", tpl14 && tpl14.key === "skselama2026");
  const selC = await window.selectTemplateBytes("SK_SELAMA_2026.roz");
  check("selectTemplateBytes (selepas daftar): SK SELAMA -> library, sepadan", selC && selC.source === "library" && selC.matched === true);
  check("selectTemplateBytes (selepas daftar): bait templat seller (@8==34)", selC && selC.bytes[8] === 34);
  await window.tplDelete(tpl14.key);
  check("tplDelete: pustaka kembali kosong", (await window.tplAll()).length === 0);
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
  console.log("== 15. v4.7: Sekolah tanpa templat -> fail kosong + amaran (TIDAK ditolak); daftar -> fail penuh; migrasi lama ==");
  const dom5 = makeDom();
  await sleep(400);
  dom5.window.go("submit");
  dom5.document.getElementById("fCode").value = "SMK9999";
  dom5.document.getElementById("fShort").value = "SMKL";
  const roz5 = new dom5.window.File(["ROZ-LAIN"], "SMK LAIN 2026.roz", { type: "application/octet-stream" });
  dom5.window.setRoz(roz5);
  await dom5.window.submitRequest();
  await sleep(200);
  dom5.window.go("admin");
  dom5.document.getElementById("adminPin").value = "202020";
  dom5.window.adminLogin();
  await sleep(200);
  await dom5.window.renderAdmin();
  await sleep(200);
  dom5.document.getElementById("setStart").value = "2028-12-01";
  dom5.document.getElementById("setStart").dispatchEvent(new dom5.window.Event("change", { bubbles: true }));
  const rows5 = await dom5.window.dbAll();
  const sub5 = rows5.find(s => s.code === "SMK9999");
  check("permohonan sekolah lain disimpan (Menunggu)", !!sub5 && sub5.status === "wait");
  const gen5 = dom5.document.querySelector('#adminList [data-action="generate"][data-id="' + sub5.id + '"]');
  gen5.dispatchEvent(new dom5.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  let ready5 = false;
  for (let i = 0; i < 40; i++) {
    await sleep(50);
    const rows = await dom5.window.dbAll();
    const s = rows.find(r => r.id === sub5.id);
    if (s && s.status === "ready") { ready5 = true; break; }
  }
  check("Generate sekolah tanpa templat: status jadi Sedia (TIDAK ditolak)", ready5);
  const rows5b = await dom5.window.dbAll();
  const sub5b = rows5b.find(s => s.id === sub5.id);
  const spl5b = sub5b && sub5b.files.spl ? Buffer.from(await sub5b.files.spl.arrayBuffer()) : null;
  check("Generate sekolah tanpa templat: main.spl 16781 (kosong)", spl5b && spl5b.length === 16781);
  check("Generate sekolah tanpa templat: .rox nama ikut .roz", sub5b && sub5b.files.rox && sub5b.files.rox.name === "SMK LAIN 2026.rox");
  check("Generate sekolah tanpa templat: amaran templat ditanda", sub5b && sub5b.templateWarning === true);
  check("Generate sekolah tanpa templat: kad tunjuk amaran", txt(dom5.document, "#adminList").includes("templat kosong"));
  check("Generate sekolah tanpa templat: toast sebut 'templat penuh'", txt(dom5.document, "#toast").includes("templat penuh"));
  // Daftar templat SK SELAMA -> permohonan SK SELAMA dapat fail penuh.
  const tpl15 = await dom5.window.registerTemplate(new dom5.window.File([sellerSpl], "main.spl", { type: "application/octet-stream" }));
  check("daftar templat (dom5): kunci 'skselama2026'", tpl15 && tpl15.key === "skselama2026");
  dom5.window.go("submit");
  dom5.document.getElementById("fCode").value = "KBA1008";
  dom5.document.getElementById("fShort").value = "SKS";
  const roz5b = new dom5.window.File([rozBuf], "1796574773_SK SELAMA 2026.roz", { type: "application/octet-stream" });
  dom5.window.setRoz(roz5b);
  await dom5.window.submitRequest();
  await sleep(200);
  await dom5.window.renderAdmin();
  await sleep(200);
  const rows5c = await dom5.window.dbAll();
  const sub5c = rows5c.find(s => s.rozName === "1796574773_SK SELAMA 2026.roz" && s.status === "wait");
  const gen5c = dom5.document.querySelector('#adminList [data-action="generate"][data-id="' + sub5c.id + '"]');
  gen5c.dispatchEvent(new dom5.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  let ready5c = false;
  for (let i = 0; i < 40; i++) {
    await sleep(50);
    const rows = await dom5.window.dbAll();
    const s = rows.find(r => r.id === sub5c.id);
    if (s && s.status === "ready") { ready5c = true; break; }
  }
  check("Generate nama dinormalkan (cap masa + ruang): status jadi Sedia", ready5c);
  const rows5d = await dom5.window.dbAll();
  const sub5d = rows5d.find(s => s.id === sub5c.id);
  const spl5d = sub5d && sub5d.files.spl ? Buffer.from(await sub5d.files.spl.arrayBuffer()) : null;
  check("Generate nama dinormalkan (v4.11 — penjana, nama dari kandungan): main.spl 44304", spl5d && spl5d.length === 44304);
  check("Generate nama dinormalkan: .rox nama format seller '<capmasa>_SK SELAMA 2028.rox'", sub5d && sub5d.files.rox && /^\d{10}_SK SELAMA 2028\.rox$/.test(sub5d.files.rox.name));
  check("Generate nama dinormalkan: nama .roz tersimpan 'SK SELAMA 2028.roz' (bukan nama fail dihantar)", spl5d && spl5d.includes(Buffer.from("SK SELAMA 2028.roz")));
  check("Generate nama dinormalkan: tiada amaran templat", sub5d && sub5d.templateWarning === false);
  await dom5.window.tplDelete(tpl15.key);
  // Migrasi templat lama (localStorage ste_tpl) -> pustaka.
  const dom6 = makeDom();
  await sleep(400);
  const existing6 = await dom6.window.tplAll();
  for (const t of existing6) await dom6.window.tplDelete(t.key);
  dom6.window.localStorage.setItem("ste_tpl", sellerSpl.toString("base64"));
  const sel6 = await dom6.window.selectTemplateBytes("SK_SELAMA_2026.roz");
  check("migrasi: templat lama dijumpai melalui pustaka", sel6 && sel6.source === "library" && sel6.matched === true);
  check("migrasi: bait templat seller (@8==34)", sel6 && sel6.bytes[8] === 34);
  check("migrasi: localStorage ste_tpl dibuang", dom6.window.localStorage.getItem("ste_tpl") === null);
  check("migrasi: pustaka ada 1 templat", (await dom6.window.tplAll()).length === 1);
  check("tiada ralat jsdom dalam sesi dom5", dom5.errors.length === 0);
  check("tiada ralat jsdom dalam sesi dom6", dom6.errors.length === 0);

  console.log("== 16. v4.8: Daftar templat -> permohonan sedia ada dikemas kini automatik (v4.9: hanya yang ada amaran) ==");
  const dom7 = makeDom();
  await sleep(400);
  const existing7 = await dom7.window.tplAll();
  for (const t of existing7) await dom7.window.tplDelete(t.key);
  check("pustaka dikosongkan dahulu (DB dikongsi antara sesi)", (await dom7.window.tplAll()).length === 0);
  dom7.window.go("submit");
  dom7.document.getElementById("fCode").value = "KBA1008";
  dom7.document.getElementById("fShort").value = "SKS";
  // .roz PALSU (kandungan bukan .roz sebenar) tetapi NAMANYA sepadan SK SELAMA —
  // penjana gagal -> laluan templat kosong + amaran (inilah kes yang kemas kini automatik kena baiki).
  const roz7 = new dom7.window.File(["ROZ-LAIN"], "SK_SELAMA_2026.roz", { type: "application/octet-stream" });
  dom7.window.setRoz(roz7);
  await dom7.window.submitRequest();
  await sleep(200);
  dom7.window.go("admin");
  dom7.document.getElementById("adminPin").value = "202020";
  dom7.window.adminLogin();
  await sleep(200);
  await dom7.window.renderAdmin();
  await sleep(200);
  const rows7 = await dom7.window.dbAll();
  const sub7 = rows7.filter(s => s.code === "KBA1008" && s.status === "wait" && s.rozName === "SK_SELAMA_2026.roz").sort((a, b) => b.createdAt - a.createdAt)[0];
  check("permohonan baharu (dom7) disimpan (Menunggu)", !!sub7);
  const gen7 = dom7.document.querySelector('#adminList [data-action="generate"][data-id="' + sub7.id + '"]');
  gen7.dispatchEvent(new dom7.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  let ready7 = false;
  for (let i = 0; i < 40; i++) {
    await sleep(50);
    const rows = await dom7.window.dbAll();
    const s = rows.find(r => r.id === sub7.id);
    if (s && s.status === "ready") { ready7 = true; break; }
  }
  check("sebelum daftar templat: status jadi Sedia", ready7);
  const rows7a = await dom7.window.dbAll();
  const sub7a = rows7a.find(s => s.id === sub7.id);
  check("sebelum daftar templat: amaran ditanda (penjana gagal, main.spl kosong)", sub7a && sub7a.templateWarning === true);
  const spl7a = sub7a && sub7a.files.spl ? Buffer.from(await sub7a.files.spl.arrayBuffer()) : null;
  check("sebelum daftar templat: main.spl 16781 (kosong, laluan sandaran)", spl7a && spl7a.length === 16781);
  // Daftar templat melalui input #inTpl (laluan UI sebenar).
  const inTpl7 = dom7.document.getElementById("inTpl");
  const tplFile7 = new dom7.window.File([sellerSpl], "main.spl", { type: "application/octet-stream" });
  Object.defineProperty(inTpl7, "files", { value: [tplFile7], configurable: true });
  inTpl7.dispatchEvent(new dom7.window.Event("change", { bubbles: true }));
  let refreshed7 = false;
  for (let i = 0; i < 40; i++) {
    await sleep(100);
    const rows = await dom7.window.dbAll();
    const s = rows.find(r => r.id === sub7.id);
    if (s && s.status === "ready" && s.templateWarning === false) { refreshed7 = true; break; }
  }
  check("selepas daftar templat: permohonan dikemas kini automatik (amaran hilang)", refreshed7);
  const rows7b = await dom7.window.dbAll();
  const sub7b = rows7b.find(s => s.id === sub7.id);
  const spl7b = sub7b && sub7b.files.spl ? Buffer.from(await sub7b.files.spl.arrayBuffer()) : null;
  check("selepas daftar: main.spl 44304 (fail penuh templat pustaka — penjana masih gagal atas .roz palsu)", spl7b && spl7b.length === 44304);
  check("selepas daftar: main.spl tarikh hari ini (mula relief semasa)", spl7b && spl7b.readInt32LE(20) === today.getDate() && spl7b.readInt32LE(24) === today.getMonth() + 1 && spl7b.readInt32LE(28) === today.getFullYear());
  check("selepas daftar: .rox nama tersimpan templat", sub7b && sub7b.files.rox && sub7b.files.rox.name === STORED_ROX_NAME);
  const zip7b = sub7b && sub7b.files.zip ? Buffer.from(await sub7b.files.zip.arrayBuffer()) : null;
  const zp7 = zip7b ? parseZip(zip7b) : null;
  check("selepas daftar: ZIP dibina semula (main.spl penuh + .rox terkini)", !!zp7 && zp7.count === 2 && zp7.entries[0].data.length === 44304 && zp7.entries[1].name === STORED_ROX_NAME);
  check("selepas daftar: ZIP .rox salinan bait .roz palsu (tiada label #1167 — dijangka)", !!zp7 && zp7.entries[1].data.toString() === "ROZ-LAIN");
  check("toast kemas kini automatik dipaparkan", txt(dom7.document, "#toast").includes("dikemas kini automatik"));
  check("tiada ralat jsdom dalam sesi dom7", dom7.errors.length === 0);

  console.log("== 17. v4.11: Penjana .roz -> main.spl (parseRoz + buildSplFromRoz) ==");
  const ref = window.getSellerRef();
  check("getSellerRef: rujukan seller lengkap (blankTail = ekor penuh 16474, v4.10)", ref && ref.sellerHdr.length === 36 && ref.pre.length === 224 && ref.tail.length === 17809 && ref.blankTail.length === 16474);
  const p26 = window.parseRoz(new window.Uint8Array(rozBuf));
  check("parseRoz 2026: sekolah SK SELAMA (K)", p26.school === "SEKOLAH KEBANGSAAN SELAMA (K)");
  check("parseRoz 2026: tahun 2026", p26.yearLabel === "2026");
  check("parseRoz 2026: nama pendek 'SK SELAMA' (corak '|X - KELAS;', v4.11)", p26.shortSchool === "SK SELAMA");
  check("parseRoz 2026: 18 guru", p26.teachers.length === 18);
  check("parseRoz 2026: 25 subjek", p26.subjects.length === 25);
  check("parseRoz 2026: 17 kelas", p26.classes.length === 17);
  check("parseRoz 2026: 11 bilik", p26.rooms.length === 11);
  check("parseRoz 2026: guru pertama NAIM? (bukan — senarai seller)", p26.teachers[0].name === "SITI NOR 'IZZAH BINTI ZAKARIAH");
  const g26 = window.buildSplFromRoz(new window.Uint8Array(rozBuf), "SK_SELAMA_2026.roz", 1, 12, 2026, ref, 1796574773);
  check("buildSpl 2026: Mod A (set guru seller tepat)", g26.info.mode === "A");
  check("buildSpl 2026: saiz 44304 (nama seller 29+18 aksara)", g26.splBytes.length === 44304);
  check("buildSpl 2026: nama .rox format seller (cap masa seller)", g26.roxName === STORED_ROX_NAME);
  check("buildSpl 2026: nama .roz tersimpan 'SK SELAMA 2026.roz'", g26.storedRozName === STORED_ROZ_NAME);
  check("buildSpl 2026: tarikh 1/12/2026", new DataView(g26.splBytes.buffer).getInt32(28, true) === 2026);
  check("buildSpl 2026: SAMA BAIK dengan fail berfungsi d0ecc4ad (v4.11 \u2014 tiada tampalan)", Buffer.from(g26.splBytes).equals(workingSplBuf));
  const pJun = window.parseRoz(new window.Uint8Array(junRozBuf));
  check("parseRoz Jun: sekolah sama (SK SELAMA (K))", pJun.school === "SEKOLAH KEBANGSAAN SELAMA (K)");
  check("parseRoz Jun: tahun label 2025", pJun.yearLabel === "2025");
  check("parseRoz Jun: nama pendek 'SK SELAMA' (v4.11)", pJun.shortSchool === "SK SELAMA");
  check("parseRoz Jun: 25 subjek", pJun.subjects.length === 25);
  check("parseRoz Jun: 17 kelas", pJun.classes.length === 17);
  check("parseRoz Jun: 11 bilik", pJun.rooms.length === 11);
  check("parseRoz Jun: 0 guru (penanda GURU; tiada — diketahui, bukan ralat)", pJun.teachers.length === 0);
  check("parseRoz Jun: kelas PPKI 6 EXORA (bukan 5)", pJun.classes.some(c => c.name === "PPKI 6 EXORA"));
  const gJun = window.buildSplFromRoz(new window.Uint8Array(junRozBuf), "SK SELAMA JUN MASUK 7.40 rehat 20 kosong.roz", 7, 12, 2026, ref, 1796574773);
  check("buildSpl Jun: Mod B (set guru tidak sama seller)", gJun.info.mode === "B");
  check("buildSpl Jun: saiz 18302 (v4.11: nama seller 29+18, bukan nama fail 44+44)", gJun.splBytes.length === 18302);
  check("buildSpl Jun: ekor bermula i32=0 (bukan 'Unfo' ~1.9 bilion — punca 'damaged' v4.9)", new DataView(gJun.splBytes.buffer).getInt32(1828, true) === 0);
  check("buildSpl Jun: 'Unfortunately' @ 3282 (= 1828 + 1454 pra-laporan)", Buffer.from(gJun.splBytes).indexOf(Buffer.from("Unfortunately")) === 3282);
  check("buildSpl Jun: tarikh 7/12/2026", new DataView(gJun.splBytes.buffer).getInt32(20, true) === 7 && new DataView(gJun.splBytes.buffer).getInt32(28, true) === 2026);
  check("buildSpl Jun: nama .rox format seller (cap masa seller)", gJun.roxName === STORED_ROX_NAME);
  check("buildSpl Jun: nama .roz tersimpan 'SK SELAMA 2026.roz'", gJun.storedRozName === STORED_ROZ_NAME);
  check("buildSpl Jun: ADA data subjek/kelas/bilik (bukan templat kosong)", Buffer.from(gJun.splBytes).includes(Buffer.from("GALAKAN MEMBACA")) && Buffer.from(gJun.splBytes).includes(Buffer.from("PPKI 6 EXORA")));
  const pPalsu = window.parseRoz(new window.Uint8Array([82, 79, 90, 45, 76, 65, 73, 78]));
  check("parseRoz palsu: 0 guru/subjek/kelas/bilik", pPalsu.teachers.length === 0 && pPalsu.subjects.length === 0 && pPalsu.classes.length === 0 && pPalsu.rooms.length === 0);
  check("buildSpl palsu: lempar ralat (laluan sandaran templat ambil alih)", (() => { try { window.buildSplFromRoz(new window.Uint8Array([82, 79, 90, 45, 76, 65, 73, 78]), "X.roz", 7, 12, 2026, ref); return false; } catch (e) { return true; } })());
  check("tiada ralat jsdom dalam sesi dom1 (penjana)", errors.length === 0);

  console.log("== 18. v4.12: Regresi PIN live — listAll mesti hantar PIN sebenar (bukan '1') ==");
  // Senario Naim (screenshot 7/12 16:40): log masuk PIN 202020 BERJAYA (panel admin
  // terpapar), tetapi senarai permohonan gagal "Could not load submissions: Wrong PIN".
  // Punca: listAll() hantar sessionStorage 'ste_admin' (bendera log masuk = "1")
  // sebagai PIN, bukan 'ste_pin' (PIN sebenar). Backend tolak "1" != "202020".
  const dom8 = makeDom(html.replace('const WEB_APP_URL = "";', 'const WEB_APP_URL = "https://live.example/exec";'));
  await sleep(400);
  const w8 = dom8.window, d8 = dom8.document;
  const apiCalls8 = [];
  // api() ialah function declaration (boleh diganti); isLive() pula const — jadi
  // Mod Live diaktifkan melalui WEB_APP_URL dalam HTML, bukan override isLive.
  w8.api = async (action, payload) => {
    apiCalls8.push({ action, pin: payload && payload.pin });
    if (payload && payload.pin !== "202020") throw new Error("Wrong PIN"); // macam checkPin_ backend
    if (action === "adminPing") return { ok: true };
    if (action === "listAll") return { submissions: [] };
    return { ok: true };
  };
  d8.getElementById("adminPin").value = "202020";
  w8.adminLogin();
  let panel8 = false;
  for (let i = 0; i < 40; i++) {
    await sleep(50);
    if (!d8.getElementById("adminPanel").hidden) { panel8 = true; break; }
  }
  check("log masuk live PIN 202020: panel admin terpapar", panel8);
  check("log masuk live: ste_admin='1' (bendera) dan ste_pin='202020' (PIN)", w8.sessionStorage.getItem("ste_admin") === "1" && w8.sessionStorage.getItem("ste_pin") === "202020");
  await sleep(300);
  const listCall8 = apiCalls8.find(c => c.action === "listAll");
  check("listAll live: dipanggil dengan PIN sebenar '202020' (bukan '1')", !!listCall8 && listCall8.pin === "202020");
  check("listAll live: tiada panggilan dengan PIN '1'", !apiCalls8.some(c => c.action === "listAll" && c.pin === "1"));
  check("senarai permohonan: TIADA ralat 'Wrong PIN' dipaparkan", !txt(d8, "#adminList").includes("Wrong PIN"));
  check("tiada ralat jsdom dalam sesi dom8 (PIN live)", dom8.errors.length === 0);

  console.log(`\nRINGKASAN: ${pass} lulus, ${fail} gagal`);
  process.exit(fail || errors.length || dom2.errors.length || dom3.errors.length || dom4.errors.length || dom8.errors.length ? 1 : 0);
})().catch(e => { console.error("Ujian ranap:", e); process.exit(1); });
