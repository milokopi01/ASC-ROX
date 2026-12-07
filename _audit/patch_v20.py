#!/usr/bin/env python3
# Patch v2.0 "Komersial" untuk Penukar Relief aSc.
# Asas: asc-relief-converter-v1.3/index.html (disalin ke v2.0).
# JANGAN lari skrip ini dua kali pada fail yang sama — semua gantian
# menegaskan kiraan tepat 1 dan akan gagal jika sudah ditampal.
# Semak selepas lari: node --check pada setiap blok <script> + ujian arc7.
import re, sys

DIR = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v2.0"
P = DIR + "/index.html"
t = open(P, encoding="utf-8").read()

def ganti(lama, baru, jangkaan=1, nama=""):
    global t
    n = t.count(lama)
    assert n == jangkaan, f"GANTI GAGAL [{nama}]: jumpa {n}, jangka {jangkaan}: {lama[:90]!r}"
    t = t.replace(lama, baru)

def ganti_regex(corak, baru, jangkaan=1, nama=""):
    global t
    n = len(re.findall(corak, t))
    assert n == jangkaan, f"GANTI-REGEX GAGAL [{nama}]: jumpa {n}, jangka {jangkaan}: {corak[:90]}"
    t = re.sub(corak, baru, t, count=jangkaan)

# ---------- 1. Versi + tajuk + kepala ----------
ganti("<title>Penukar Relief aSc — Hantar .roz Sahaja (v1.3)</title>",
      "<title>Penukar Relief aSc (v2.0) — Komersial</title>", nama="tajuk")
ganti('<p><b>Hantar .roz Sahaja (v1.3)</b> — muat naik fail <b>.roz sahaja</b> dari sekolah anda, tekan <b>Jana</b>, dan relief terus siap dalam folder aSc anda. Jalan luar talian. Laluan kedua “Saya Sudah Ada main.spl” masih ada untuk tampal tarikh sahaja pada main.spl yang sudah berfungsi.</p>',
      '<p><b>Penukar Relief aSc (v2.0)</b> — hantar fail <b>.roz</b> sekolah anda, bayar, dan ambil fail relief anda dengan kod sekolah. Admin semak bayaran dan jana fail anda.</p>', nama="kepala")
ganti('Penukar Relief aSc v1.3 — Hantar .roz Sahaja &nbsp;•&nbsp; Fail asal hanya dibaca, tidak pernah ditulis ganti &nbsp;•&nbsp; Lihat BACA-SAYA.txt dan FORMAT.md.',
      'Penukar Relief aSc v2.0 — Komersial &nbsp;•&nbsp; Fail asal hanya dibaca, tidak pernah ditulis ganti &nbsp;•&nbsp; Lihat BACA-SAYA.txt dan FORMAT.md.', nama="kaki")
ganti('const ARC_VERSI = "1.3"; // versi app — dipaparkan + ditulis dalam Laporan Ralat\nconst ARC_CACHE = "arc-relief-v1-3"; // nama cache PWA (mesti sepadan dengan sw.js)',
      'const ARC_VERSI = "2.0"; // versi app — dipaparkan + ditulis dalam Laporan Ralat\nconst ARC_CACHE = "arc-relief-v2-0"; // nama cache PWA (mesti sepadan dengan sw.js)\n/* v2.0 (komersial) — MAKLUMAT BAYARAN. Naim: isi pemalar ini dengan\n   butiran bayaran sebenar (harga, bank, nombor akaun, nama akaun).\n   Selagi kosong, wajah pembeli papar "Hubungi admin untuk maklumat\n   bayaran." Jangan letak kata laluan atau PIN di sini. */\nconst ARC_BAYARAN = {harga:"", bank:"", noAkaun:"", namaAkaun:""};',
      nama="versi+bayaran")

# ---------- 2. CSS gaya hacker ----------
ganti("  .laporan-ralat .butang{margin-right:8px;margin-bottom:4px}\n</style>",
      """  .laporan-ralat .butang{margin-right:8px;margin-bottom:4px}
  /* v2.0 — wajah admin gaya hacker + pautan admin */
  #wajahAdmin{background:#050805;border-radius:14px;padding:6px 0 14px}
  #wajahAdmin .kad{background:#0a120a;border:1px solid #14532d;color:#bbf7d0;box-shadow:none}
  #wajahAdmin .kad h2,#wajahAdmin .kad h3{color:#4ade80}
  #wajahAdmin .kad p,#wajahAdmin .kad label{color:#bbf7d0}
  #wajahAdmin .nota{color:#86efac}
  #wajahAdmin input[type=text],#wajahAdmin input[type=password],#wajahAdmin input[type=date]{background:#020617;color:#a7f3d0;border-color:#14532d;font-family:ui-monospace,Menlo,Consolas,monospace}
  #wajahAdmin .butang{background:#166534;box-shadow:0 3px 0 #052e16}
  #wajahAdmin .butang.kedua{background:transparent;color:#4ade80;border-color:#4ade80;box-shadow:none}
  #wajahAdmin .butang.bahaya{background:#7f1d1d;box-shadow:0 3px 0 #450a0a}
  #wajahAdmin .jadual-admin{width:100%;border-collapse:collapse;font-size:13px;font-family:ui-monospace,Menlo,Consolas,monospace}
  #wajahAdmin .jadual-admin th,#wajahAdmin .jadual-admin td{border:1px solid #14532d;padding:6px 8px;text-align:left;vertical-align:top}
  #wajahAdmin .jadual-admin th{color:#4ade80;background:#052e16}
  #wajahAdmin .jadual-admin button{background:#166534;color:#fff;border:0;border-radius:8px;padding:6px 10px;margin:2px 4px 2px 0;cursor:pointer;font-size:13px}
  #wajahAdmin .log{background:#000;border:1px solid #14532d;border-radius:10px;padding:12px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;color:#4ade80;white-space:pre-wrap;word-break:break-word;max-height:320px;overflow:auto}
  #wajahAdmin .tag-status.Baru{background:#1e3a8a;color:#bfdbfe}
  #wajahAdmin a{color:#4ade80}
  #wajahAdmin .amaran{background:#451a03;border-color:#f59e0b;color:#fde68a}
  #wajahAdmin .ralat{background:#450a0a;border-color:#ef4444;color:#fecaca}
  #wajahAdmin .berjaya{background:#052e16;border-color:#22c55e;color:#bbf7d0}
  .pautan-admin{display:block;text-align:center;margin-top:6px;color:var(--muted);font-size:14px}
</style>""", nama="css-hacker")

# ---------- 3. Komen kepala skrip (nota v2.0) ----------
ganti("Portal TIDAK diubah. */",
      """Portal TIDAK diubah.
   v2.0 (komersial): Portal lama DIGANTIKAN aliran komersial — wajah
   pembeli minimalis (hantar .roz + kod sekolah + slip bayaran; ambil
   fail dengan kod sekolah, Pasang ke aSc / Muat Turun Fail) dan wajah
   admin gaya hacker (jadual pembelian, Lihat Slip, Jana, Laporan &
   Sistem, Alatan Admin). PIN admin dibaca dari tab "admin key" A1
   (Code.gs v2.0 — WAJIB deploy semula, New version). ARC_BAYARAN
   (maklumat bayaran) masih kosong — Naim isi butirannya. */""", nama="komen-v20")

# ---------- 4. Backend demo (tiruan Code.gs v2.0) ----------
ganti('const ARC_PIN_LALAI="202020";',
      'const ARC_PIN_LALAI="202020";\nlet arcDemoPinSemasa="202020"; // v2.0 (demo) — tiruan tab "admin key": PIN dibaca dari sini; tukarPin kemas kini nilai ini.',
      nama="demo-pin-var")
ganti('const pinBetul = data.pin===ARC_PIN_LALAI;',
      'const pinBetul = data.pin===arcDemoPinSemasa;', nama="demo-pin-semak")
ganti('if(tindakan==="ping"){ selesai({ok:true, mod:"demo"}); return; }',
      'if(tindakan==="ping"){ selesai({ok:true, mod:"demo", versi:"v2.0"}); return; }', nama="demo-ping")
ganti('''      if(tindakan==="submit"){
        if(!data.kod || !data.namaPendek || !data.rozB64){ selesai({ok:false, ralat:"Kod sekolah, nama pendek dan fail .roz diperlukan."}); return; }
        const rekod={
          id:"ARC-"+Date.now().toString(36).toUpperCase(),
          tarikh:new Date().toISOString().slice(0,10),
          kod:String(data.kod).toUpperCase(), namaPendek:String(data.namaPendek).toUpperCase(),
          namaFail:data.namaFail||"fail.roz", status:"Baru",
          tarikhMula:"", tarikhAkhir:"", rozB64:data.rozB64, splB64:"", roxB64:""
        };''',
      '''      if(tindakan==="submit"){
        if(!data.kod || !data.namaPendek || !data.rozB64){ selesai({ok:false, ralat:"Kod sekolah, nama pendek dan fail .roz diperlukan."}); return; }
        if(!data.slipB64 || !data.slipNama){ selesai({ok:false, ralat:"Slip pembayaran diperlukan — muat naik slip (gambar atau PDF)."}); return; }
        if(["image/jpeg","image/png","image/gif","image/webp","application/pdf"].indexOf(data.slipMime||"")<0){ selesai({ok:false, ralat:"Slip mesti gambar (JPEG/PNG/GIF/WebP) atau PDF."}); return; }
        if(Math.floor(String(data.slipB64).replace(/\\s/g,"").length*3/4) > 5*1024*1024){ selesai({ok:false, ralat:"Slip melebihi had 5 MB."}); return; }
        const rekod={
          id:"ARC-"+Date.now().toString(36).toUpperCase(),
          tarikh:new Date().toISOString().slice(0,10),
          kod:String(data.kod).toUpperCase(), namaPendek:String(data.namaPendek).toUpperCase(),
          namaFail:data.namaFail||"fail.roz", status:"Baru",
          tarikhMula:"", tarikhAkhir:"", rozB64:data.rozB64, splB64:"", roxB64:"",
          slipB64:data.slipB64, slipNama:data.slipNama||"", slipMime:data.slipMime||"", slipId:"DEMO-SLIP-"+Date.now().toString(36).toUpperCase()
        };''', nama="demo-submit")
ganti('selesai({ok:true, senarai: senarai.map(r=>({id:r.id, tarikh:r.tarikh, kod:r.kod, namaPendek:r.namaPendek, namaFail:r.namaFail, status:r.status, tarikhMula:r.tarikhMula, tarikhAkhir:r.tarikhAkhir}))});',
      'selesai({ok:true, senarai: senarai.map(r=>({id:r.id, tarikh:r.tarikh, kod:r.kod, namaPendek:r.namaPendek, namaFail:r.namaFail, status:r.status, tarikhMula:r.tarikhMula, tarikhAkhir:r.tarikhAkhir, slipNama:r.slipNama||"", adaSlip:!!r.slipB64}))});',
      nama="demo-listall")
ganti('selesai({ok:true, senarai: senarai.filter(r=>r.kod===kod).map(r=>({id:r.id, tarikh:r.tarikh, kod:r.kod, namaPendek:r.namaPendek, namaFail:r.namaFail, status:r.status, tarikhMula:r.tarikhMula, tarikhAkhir:r.tarikhAkhir}))});',
      'selesai({ok:true, senarai: senarai.filter(r=>r.kod===kod).map(r=>({id:r.id, tarikh:r.tarikh, kod:r.kod, namaPendek:r.namaPendek, namaFail:r.namaFail, status:r.status, tarikhMula:r.tarikhMula, tarikhAkhir:r.tarikhAkhir, slipNama:r.slipNama||"", adaSlip:!!r.slipB64}))});',
      nama="demo-listsaya")
ganti('''      if(tindakan==="getRoz"){
        if(!pinBetul){ selesai({ok:false, ralat:"PIN salah."}); return; }
        const r=senarai.find(x=>x.id===data.id);
        if(!r){ selesai({ok:false, ralat:"Permohonan tidak dijumpai."}); return; }
        selesai({ok:true, rozB64:r.rozB64, namaFail:r.namaFail, kod:r.kod, namaPendek:r.namaPendek}); return;
      }''',
      '''      if(tindakan==="getRoz"){
        if(!pinBetul){ selesai({ok:false, ralat:"PIN salah."}); return; }
        const r=senarai.find(x=>x.id===data.id);
        if(!r){ selesai({ok:false, ralat:"Permohonan tidak dijumpai."}); return; }
        selesai({ok:true, rozB64:r.rozB64, namaFail:r.namaFail, kod:r.kod, namaPendek:r.namaPendek}); return;
      }
      if(tindakan==="getSlip"){
        if(!pinBetul){ selesai({ok:false, ralat:"PIN salah."}); return; }
        const r=senarai.find(x=>x.id===data.id);
        if(!r || !r.slipB64){ selesai({ok:false, ralat:"Slip tiada."}); return; }
        selesai({ok:true, slipB64:r.slipB64, slipNama:r.slipNama||"", slipMime:r.slipMime||""}); return;
      }''', nama="demo-getslip")
ganti('''      if(tindakan==="tukarPin"){
        if(!pinBetul){ selesai({ok:false, ralat:"PIN lama salah."}); return; }
        selesai({ok:false, ralat:"Tukar PIN hanya tersedia dalam mod live (server). Mod Demo sentiasa guna PIN 202020."}); return;
      }''',
      '''      if(tindakan==="tukarPin"){
        if(!pinBetul){ selesai({ok:false, ralat:"PIN lama salah."}); return; }
        if(!/^\\d{6}$/.test(String(data.pinBaru||""))){ selesai({ok:false, ralat:"PIN baharu mesti 6 digit."}); return; }
        arcDemoPinSemasa=String(data.pinBaru); // v2.0 (demo) — tiruan tulis A1 tab "admin key"
        selesai({ok:true}); return;
      }''', nama="demo-tukarpin")

# ---------- 5. Laporan ralat terakhir ----------
ganti('let arcPinAdmin="";',
      'let arcPinAdmin="";\nlet arcLaporanTerakhirTeks=""; // v2.0 — laporan ralat terakhir (dipapar di seksyen Laporan & Sistem admin)',
      nama="laporan-var")
ganti('''function arcTunjukRalatDenganLaporan(el, mesej, konteks){
  let laporan="";
  try{ laporan=arcBinaLaporanRalat(konteks||{}); }catch(e){ laporan=""; }''',
      '''function arcTunjukRalatDenganLaporan(el, mesej, konteks){
  let laporan="";
  try{ laporan=arcBinaLaporanRalat(konteks||{}); }catch(e){ laporan=""; }
  try{ if(laporan) arcLaporanTerakhirTeks=laporan; }catch(e){} // v2.0 — simpan untuk seksyen Laporan & Sistem''',
      nama="laporan-simpan")

# ---------- 6. Ganti blok Portal lama dengan blok komersial ----------
js_baru = open(DIR + "/_audit/v20_js_admin.txt", encoding="utf-8").read()
mula = t.index("function arcLukisSenarai(el, senarai, untukAdmin){")
akhir = t.index("function arcTukarTab(nama){")
assert mula < akhir, "span Portal tidak sah"
t = t[:mula] + js_baru + t[akhir:]

# ---------- 7. arcTukarTab (tab dalaman Alatan Admin sahaja) ----------
ganti('''function arcTukarTab(nama){
  const peta={roz:"tabRoz", terus:"tabTerus", portal:"tabPortal"};
  for(const k of Object.keys(peta)){
    document.getElementById(peta[k]).classList.toggle("sembunyi", k!==nama);
    document.getElementById("tabBtn"+k[0].toUpperCase()+k.slice(1)).classList.toggle("aktif", k===nama);
  }
}''',
      '''/* v2.0 — tab dalaman Alatan Admin sahaja (Portal lama dibuang). */
function arcTukarTab(nama){
  const peta={roz:"tabRoz", terus:"tabTerus"};
  for(const k of Object.keys(peta)){
    const s=document.getElementById(peta[k]); if(s) s.classList.toggle("sembunyi", k!==nama);
    const b=document.getElementById("tabBtn"+k[0].toUpperCase()+k.slice(1)+"2"); if(b) b.classList.toggle("aktif", k===nama);
  }
}''', nama="tukar-tab")

# ---------- 8. Panggilan mula (startup) ----------
ganti('''document.getElementById("tabBtnRoz").addEventListener("click", ()=>arcTukarTab("roz"));
document.getElementById("tabBtnTerus").addEventListener("click", ()=>arcTukarTab("terus"));
document.getElementById("tabBtnPortal").addEventListener("click", ()=>arcTukarTab("portal"));
arcPasangTabRoz();
arcPasangTabTerus();
arcPasangTabPortal();''',
      '''const _bRoz2=document.getElementById("tabBtnRoz2"); if(_bRoz2) _bRoz2.addEventListener("click", ()=>arcTukarTab("roz"));
const _bTerus2=document.getElementById("tabBtnTerus2"); if(_bTerus2) _bTerus2.addEventListener("click", ()=>arcTukarTab("terus"));
arcPasangTabRoz();
arcPasangTabTerus();
arcPasangPembeli();
arcPasangAdmin();
arcTunjukWajah("pembeli");''', nama="startup")

# ---------- 9. Eksport ARC1 ----------
ganti('''  folderSemasa:function(){ return {handle:arcFolderHandle, nama:arcFolderNama, sumber:arcFolderSumber}; }
};''',
      '''  folderSemasa:function(){ return {handle:arcFolderHandle, nama:arcFolderNama, sumber:arcFolderSumber}; },
  bayaran:ARC_BAYARAN, tunjukWajah:arcTunjukWajah,
  lukisSenaraiPembeli:arcLukisSenaraiPembeli, ambilPasang:arcAmbilPasang,
  lukisJadualAdmin:arcLukisJadualAdmin, lihatSlip:arcLihatSlip,
  bukaJanaAdmin2:arcBukaJanaAdmin2, muatSenaraiAdmin2:arcMuatSenaraiAdmin2,
  kemasInfoSistem:arcKemasInfoSistem, pasangPembeli:arcPasangPembeli, pasangAdmin:arcPasangAdmin,
  demoPinBaca:function(){ return arcDemoPinSemasa; }
};''', nama="arc1-export")

# ---------- 10. Struktur badan: nav + 3 tab -> wajah pembeli + wajah admin ----------
i_nav = t.index("<nav>")
i_main_tutup = t.index("</main>") + len("</main>")
# Ekstrak seksyen tabRoz / tabTerus ASAL (kekal bait demi bait, hanya dipindah).
i_roz = t.index('<section id="tabRoz">')
i_tab2 = t.index("<!-- ============ TAB 2")
tab_roz = t[i_roz:i_tab2]
i_terus = t.index('<section id="tabTerus"')
i_tab3 = t.index("<!-- ============ TAB 3")
tab_terus = t[i_terus:i_tab3]
assert "<section id=\"tabRoz\">" in tab_roz and "</section>" in tab_roz
assert "<section id=\"tabTerus\"" in tab_terus and "</section>" in tab_terus
pembeli = open(DIR + "/_audit/v20_badan_pembeli.html", encoding="utf-8").read()
admin_atas = open(DIR + "/_audit/v20_badan_admin.html", encoding="utf-8").read()
badan_baru = ("<main>\n" + pembeli + admin_atas + tab_roz + tab_terus
              + "      </div>\n    </div>\n  </div>\n</main>")
t = t[:i_nav] + badan_baru + t[i_main_tutup:]

open(P, "w", encoding="utf-8").write(t)
print("OK patch_v20: index.html ditulis semula.")
print("Semakan pantas:")
print("  tabBtnPortal tinggal:", t.count("tabBtnPortal"), "| tabPortal tinggal:", t.count("tabPortal"))
print("  wajahPembeli:", t.count('id="wajahPembeli"'), "| wajahAdmin:", t.count('id="wajahAdmin"'))
print("  ARC_BAYARAN:", t.count("ARC_BAYARAN"), "| getSlip:", t.count("getSlip"))
print("  'main.spl' dalam wajahPembeli:", "main.spl" in t[t.index('id="wajahPembeli"'):t.index('id="wajahAdmin"')])
