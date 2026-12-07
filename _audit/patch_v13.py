#!/usr/bin/env python3
# Patch v1.3 "Pasang Senyap + Penjana Universal" untuk Penukar Relief aSc.
# Dijalankan SEKALI ke atas salinan v1.2.2 -> v1.3. Setiap penggantian
# disahkan wujud tepat 1 kali; gagal = berhenti tanpa tulis.
import io, sys

P = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v1.3/index.html"
SW = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v1.3/sw.js"

def ganti(teks, lama, baru, fail="index.html"):
    global TEKS
    n = teks.count(lama)
    assert n == 1, "jangka 1, jumpa %d untuk: %r (fail %s)" % (n, lama[:90], fail)
    return teks.replace(lama, baru)

TEKS = io.open(P, encoding="utf-8").read()

# ---- A. Versi ----
TEKS = ganti(TEKS, "<title>Penukar Relief aSc — Hantar .roz Sahaja (v1.2.2)</title>",
             "<title>Penukar Relief aSc — Hantar .roz Sahaja (v1.3)</title>")
TEKS = ganti(TEKS, 'const ARC_VERSI = "1.2.2"; // versi app — dipaparkan + ditulis dalam Laporan Ralat',
             'const ARC_VERSI = "1.3"; // versi app — dipaparkan + ditulis dalam Laporan Ralat')
TEKS = ganti(TEKS, 'const ARC_CACHE = "arc-relief-v1-2-2"; // nama cache PWA (mesti sepadan dengan sw.js)',
             'const ARC_CACHE = "arc-relief-v1-3"; // nama cache PWA (mesti sepadan dengan sw.js)')
TEKS = ganti(TEKS, "Penukar Relief aSc v1.2.2 — Hantar .roz Sahaja &nbsp;•&nbsp; Fail asal hanya dibaca, tidak pernah ditulis ganti &nbsp;•&nbsp; Lihat BACA-SAYA.txt dan FORMAT.md.",
             "Penukar Relief aSc v1.3 — Hantar .roz Sahaja &nbsp;•&nbsp; Fail asal hanya dibaca, tidak pernah ditulis ganti &nbsp;•&nbsp; Lihat BACA-SAYA.txt dan FORMAT.md.")
TEKS = ganti(TEKS, "<!-- ============ TAB 1: HANTAR .roz SAHAJA (aliran utama v1.2.2) ============ -->",
             "<!-- ============ TAB 1: HANTAR .roz SAHAJA (aliran utama v1.3) ============ -->")
TEKS = ganti(TEKS, "/* ================= UI: Tab 1 — Hantar .roz Sahaja (v1.2) ================= */",
             "/* ================= UI: Tab 1 — Hantar .roz Sahaja (v1.2 + Pasang Senyap v1.3) ================= */")

# ---- B. Komen kepala skrip: perenggan v1.3 ----
TEKS = ganti(TEKS,
  "   semua laluan gagal (utama, tampal-tarikh, Portal Jana admin). */",
  "   semua laluan gagal (utama, tampal-tarikh, Portal Jana admin).\n"
  "   v1.3: Pasang Senyap + Penjana Universal — aliran utama kini 3 langkah\n"
  "   (1 Hantar .roz -> 2 Tarikh Mula + Folder Relief -> 3 Jana); mod hasil\n"
  "   \"Pasang Senyap\" tulis main.spl + .rox terus ke folder aSc melalui\n"
  "   File System Access API (showDirectoryPicker, Chrome/Edge sahaja;\n"
  "   pilih folder SEKALI, handle disimpan dalam IndexedDB, fail lama\n"
  "   disandar automatik) — panel kejayaan mod senyap TIDAK papar nama\n"
  "   fail; kebenaran ditolak / folder belum ditetapkan -> jatuh-balik ZIP\n"
  "   + sebab diberitahu; kegagalan tulis lain -> Laporan Ralat (langkah\n"
  "   \"tulis ke folder Relief\"). Teks UI aliran utama dijadikan umum\n"
  "   (bukan khusus SK SELAMA); logik Mod A dan templat contoh SK SELAMA\n"
  "   (laluan kedua) dikekalkan. Portal TIDAK diubah. */")

# ---- C. Teks UI aliran utama: umum, bukan khusus SK SELAMA ----
TEKS = ganti(TEKS,
  '    <p><b>Hantar .roz Sahaja (v1.2.2)</b> — muat naik fail <b>.roz sahaja</b>, app automatik bina <b>main.spl + .rox</b> dan tunjuk <b>bukti bait demi bait</b> sebelum benarkan muat turun. Jalan luar talian. Laluan kedua “Saya Sudah Ada main.spl” masih ada untuk tampal tarikh sahaja pada main.spl yang sudah berfungsi.</p>',
  '    <p><b>Hantar .roz Sahaja (v1.3)</b> — muat naik fail <b>.roz sahaja</b> dari sekolah anda, tekan <b>Jana</b>, dan relief terus siap dalam folder aSc anda. Jalan luar talian. Laluan kedua “Saya Sudah Ada main.spl” masih ada untuk tampal tarikh sahaja pada main.spl yang sudah berfungsi.</p>')
TEKS = ganti(TEKS,
  '      <p>Muat naik fail <b>.roz sahaja</b>. App automatik hurai fail itu, bina <b>main.spl</b> dan <b>.rox</b>, kemudian tunjuk <b>bukti</b> (bait demi bait bagi SK SELAMA, bukti struktur bagi sekolah lain) sebelum benarkan muat turun ZIP.</p>',
  '      <p>Muat naik fail <b>.roz sahaja</b> dari sekolah anda. App automatik hurai fail itu dan bina fail relief — kemudian, dalam mod Pasang Senyap, tulis terus ke folder aSc anda. Anda tidak perlu tahu atau ingat apa-apa nama fail. Dalam mod ZIP, app tunjuk <b>bukti</b> (bait demi bait bagi sekolah yang sepadan dengan fail rujukan, bukti struktur bagi sekolah lain) sebelum benarkan muat turun.</p>\n'
  '      <p class="nota"><b>Langkah 1</b> — Hantar .roz &nbsp;→&nbsp; <b>Langkah 2</b> — Tarikh Mula + Folder Relief &nbsp;→&nbsp; <b>Langkah 3</b> — Jana.</p>')
TEKS = ganti(TEKS, '<label for="failRozUtama">Fail .roz</label>',
             '<label for="failRozUtama">Langkah 1 — Fail .roz sekolah anda</label>')
TEKS = ganti(TEKS, '<label for="tarikhMulaRoz">Tarikh Mula Relief</label>',
             '<label for="tarikhMulaRoz">Langkah 2 — Tarikh Mula Relief</label>')
TEKS = ganti(TEKS,
  '      <p>1. Baca &amp; hurai fail .roz anda (sekolah, tahun, guru, subjek, kelas, bilik) &nbsp;→&nbsp; 2. Bina main.spl dari .roz itu (kepala + prakata + jadual + blok guru + ekor) dengan Tarikh Mula pada offset 20/24/28 &nbsp;→&nbsp; 3. Salin .roz jadi .rox dan tukar 4 aksara tahun pada penanda #1167 sahaja &nbsp;→&nbsp; 4. Semak bukti: bagi SK SELAMA, main.spl yang dijana mesti sama bait dengan fail asal seller (SHA ff42f50e…) kecuali bait tarikh — jika tidak, <b>DISEKAT</b>, tiada fail diserahkan &nbsp;→&nbsp; 5. Muat turun ZIP (main.spl + .rox).</p>',
  '      <p><b>Langkah 1</b> — Hantar fail .roz sekolah anda &nbsp;→&nbsp; <b>Langkah 2</b> — pilih Tarikh Mula dan Folder Relief &nbsp;→&nbsp; <b>Langkah 3</b> — tekan Jana. App: 1. Baca &amp; hurai fail .roz anda (sekolah, tahun, guru, subjek, kelas, bilik) &nbsp;→&nbsp; 2. Bina fail relief dari .roz itu (kepala + prakata + jadual + blok guru + ekor) dengan Tarikh Mula pada offset 20/24/28 &nbsp;→&nbsp; 3. Salin .roz jadi .rox dan tukar 4 aksara tahun pada penanda #1167 sahaja &nbsp;→&nbsp; 4. Semak bukti: bagi sekolah yang set gurunya sepadan dengan fail rujukan yang disahkan, fail yang dijana mesti sama bait dengan fail asal seller (SHA ff42f50e…) kecuali bait tarikh — jika tidak, <b>DISEKAT</b>, tiada fail diserahkan &nbsp;→&nbsp; 5. Pasang Senyap: tulis terus ke Folder Relief anda (fail lama disandar dahulu) — atau Muat Turun ZIP jika itu mod yang dipilih.</p>')
TEKS = ganti(TEKS,
  '      <p class="nota">Mod A (set guru sama tepat 18 guru SK SELAMA): ekor penuh fail berfungsi + grid 6 dalam blok guru (dari rekod kelas .roz; 3 guru dikecualikan) + int32[2]=34 — sasaran: fail asal seller ff42 (beza 2,851 bait dari fail berfungsi d0ec, yang tetap berfungsi dalam aSc). Mod B (sekolah lain / set guru berbeza): ekor templat kosong, ID 8 bait rawak untuk nama baharu — <b>belum disahkan dalam aSc</b>. Butiran penuh ada dalam FORMAT.md.</p>',
  '      <p class="nota">Mod A (set guru sama tepat 18 guru rujukan yang disahkan): ekor penuh fail berfungsi + grid 6 dalam blok guru (dari rekod kelas .roz; 3 guru dikecualikan) + int32[2]=34 — sasaran: fail asal seller ff42 (beza 2,851 bait dari fail berfungsi d0ec, yang tetap berfungsi dalam aSc). Mod B (sekolah lain / set guru berbeza): ekor templat kosong, ID 8 bait rawak untuk nama baharu — <b>belum disahkan dalam aSc</b>. Butiran penuh ada dalam FORMAT.md.</p>\n'
  '      <p class="nota"><b>Had yang jujur:</b> pelayar tidak benarkan laman web tulis ke folder tempatan tanpa kebenaran anda — anda pilih folder aSc (<span class="mono">C:\\TimeTables\\supl</span>) <b>SEKALI sahaja</b> melalui pemilih folder pelayar; selepas itu setiap Jana tulis terus tanpa dialog. Pasang Senyap hanya dalam <b>Chrome/Edge</b> (konteks selamat https) — Safari/Firefox tiada ciri ini dan akan guna ZIP. Portal tidak berubah: guru hantar .roz, admin Jana, guru muat turun ZIP.</p>')

# ---- D. Laluan kedua: templat dilabel jelas "Templat contoh (SK SELAMA)" ----
TEKS = ganti(TEKS,
  '<button class="butang kedua" id="btnTemplatSK" type="button">Guna main.spl SK SELAMA yang sudah disahkan</button>',
  '<button class="butang kedua" id="btnTemplatSK" type="button">Guna templat contoh (SK SELAMA) — main.spl yang sudah disahkan</button>')
TEKS = ganti(TEKS,
  '      <p class="nota">Butang ini hanya untuk <b>SK SELAMA</b>: ia guna fail main.spl SK SELAMA yang sudah disahkan berfungsi (1/12/2026) sebagai templat. Muat naik fail .roz SK SELAMA dahulu — app semak nama sekolah dalam .roz sebelum benarkan. Sekolah lain MESTI muat naik main.spl sendiri.</p>',
  '      <p class="nota">Butang ini ialah <b>templat contoh (SK SELAMA)</b> sahaja: ia guna fail main.spl sekolah contoh itu yang sudah disahkan berfungsi (1/12/2026) sebagai templat. Muat naik fail .roz sekolah contoh itu dahulu — app semak nama sekolah dalam .roz sebelum benarkan. Sekolah lain MESTI muat naik main.spl sendiri.</p>')
TEKS = ganti(TEKS,
  '"Muat naik fail .roz SK SELAMA dahulu — app perlu semak nama sekolah dalam .roz sebelum benarkan guna templat ini."',
  '"Muat naik fail .roz sekolah contoh (SK SELAMA) dahulu — app perlu semak nama sekolah dalam .roz sebelum benarkan guna templat ini."')
TEKS = ganti(TEKS,
  '"Templat SK SELAMA dimuat (main.spl yang sudah disahkan, tarikh lama 1/12/2026). Fail asal anda tidak disentuh — tampalan dibuat pada salinan baharu."',
  '"Templat contoh (SK SELAMA) dimuat (main.spl yang sudah disahkan, tarikh lama 1/12/2026). Fail asal anda tidak disentuh — tampalan dibuat pada salinan baharu."')
TEKS = ganti(TEKS,
  'throw new Error("Muat naik fail main.spl dahulu (atau guna templat SK SELAMA).");',
  'throw new Error("Muat naik fail main.spl dahulu (atau guna templat contoh SK SELAMA).");')

# ---- E. Mesej ralat / label bukti Mod A: umum ----
TEKS = ganti(TEKS,
  'throw new Error("DISEKAT: main.spl yang dijana berbeza dari fail asal seller SK SELAMA (ff42) di luar bait tarikh dan medan nama (offset "',
  'throw new Error("DISEKAT: main.spl yang dijana berbeza dari fail asal seller (ff42) di luar bait tarikh dan medan nama (offset "')
TEKS = ganti(TEKS,
  'isi="<tr><td>Mod</td><td><span class=\\"mod a\\">Mod A — SK SELAMA (disahkan)</span> — set guru sama tepat 18 guru rujukan; ekor penuh fail berfungsi + grid 6 (rekod kelas .roz) + int32[2]=34 digunakan.</td></tr>"',
  'isi="<tr><td>Mod</td><td><span class=\\"mod a\\">Mod A — disahkan</span> — set guru sama tepat 18 guru rujukan yang disahkan; ekor penuh fail berfungsi + grid 6 (rekod kelas .roz) + int32[2]=34 digunakan.</td></tr>"')

# ---- F. Laporan Ralat: petunjuk kegagalan tulis folder ----
TEKS = ganti(TEKS,
  '  if(/1993/.test(k.mesejRalat||"") && !p.some((x)=>x.indexOf("1993")>=0)) p.push("Ralat menyebut tahun 1993 — tarikh lalai templat kosong aSc; guna fail yang sudah berfungsi.");',
  '  if(/1993/.test(k.mesejRalat||"") && !p.some((x)=>x.indexOf("1993")>=0)) p.push("Ralat menyebut tahun 1993 — tarikh lalai templat kosong aSc; guna fail yang sudah berfungsi.");\n'
  '  if(/tulis ke folder Relief/i.test(k.langkah||"") || /Folder Relief/.test(k.mesejRalat||"")){\n'
  '    p.push("Penulisan ke Folder Relief gagal — semak: (1) kebenaran tulis ke folder itu ditolak (pilih semula folder dan benarkan), (2) folder dipindah / dipadam / pemacu tiada, (3) pelayar tidak sokong File System Access API (guna Chrome/Edge). Sebagai sandaran, tukar mod hasil ke \\"Muat Turun ZIP\\".");\n'
  '    if(/ditolak/i.test(k.mesejRalat||"")) p.push("Kebenaran ditolak ialah sebab paling biasa — app jatuh-balik ke ZIP dalam kes ini; untuk Pasang Senyap, tetapkan semula folder dan benarkan akses tulis bila pelayar bertanya.");\n'
  '  }')
TEKS = ganti(TEKS,
  'const petunjuk=arcPetunjukRalat({roz:roz, spl:spl, labelTahun:labelTahun, kiraGuru:kiraGuru, kiraKelas:kiraKelas, kiraSubjek:kiraSubjek, kira1166:kira1166, kira1167:kira1167, data:data, mesejRalat:mesejRalat});',
  'const petunjuk=arcPetunjukRalat({roz:roz, spl:spl, labelTahun:labelTahun, kiraGuru:kiraGuru, kiraKelas:kiraKelas, kiraSubjek:kiraSubjek, kira1166:kira1166, kira1167:kira1167, data:data, mesejRalat:mesejRalat, langkah:langkah});')

# ---- G. Blok Folder Relief (HTML) sebelum butang Jana ----
TEKS = ganti(TEKS,
  '      <button class="butang" id="btnJanaRoz" type="button" disabled>Jana &amp; Muat Turun ZIP</button>',
  '      <div id="kotakTetapkanFolder" style="border:2px solid var(--teal-gelap);border-radius:12px;padding:14px;margin-top:14px">\n'
  '        <h3 style="margin:0 0 8px">Langkah 2 — Folder Relief &amp; Cara Hasil</h3>\n'
  '        <label style="font-weight:400;display:block;margin:6px 0"><input type="radio" name="arcModHasil" id="arcModSenyap" value="senyap"> <b>Pasang Senyap ke folder aSc</b> — fail ditulis terus ke folder aSc anda, tanpa muat turun dan tanpa nama fail untuk diingati.</label>\n'
  '        <label style="font-weight:400;display:block;margin:6px 0"><input type="radio" name="arcModHasil" id="arcModZip" value="zip"> <b>Muat Turun ZIP</b> — fail diberi sebagai ZIP seperti biasa.</label>\n'
  '        <p class="nota" id="notaModHasil"></p>\n'
  '        <button class="butang kedua" id="btnTetapkanFolder" type="button">Tetapkan Folder Relief</button>\n'
  '        <p style="margin-top:10px">Folder Relief: <b id="namaFolderRelief">Belum ditetapkan</b> <button class="butang kecil kedua" id="btnTukarFolder" type="button" style="display:none">Tukar Folder</button></p>\n'
  '        <p class="nota">Pilih folder <b>aSc anda</b> (biasanya <span class="mono">C:\\TimeTables\\supl</span>) <b>SEKALI sahaja</b> — app ingat folder itu, dan setiap Jana selepas itu tulis terus tanpa sebarang dialog. Fail lama dalam folder itu <b>disandar automatik</b> sebelum diganti (nama sandaran ada cap masa). Pelayar mesti benarkan akses folder — itu peraturan keselamatan pelayar, bukan pilihan app: laman web tidak boleh tulis senyap ke folder tempatan tanpa kebenaran anda.</p>\n'
  '      </div>\n'
  '      <button class="butang" id="btnJanaRoz" type="button" disabled>Jana</button>')

# ---- H. Fungsi teras v1.3: Pasang Senyap (sebelum UI Tab 1) ----
FUNGSI_V13 = r'''
/* ================= v1.3: Pasang Senyap ke Folder Relief ================= */
/* Had pelayar yang JUJUR: laman web TIDAK BOLEH tulis ke sebarang folder
   tempatan tanpa kebenaran pengguna. File System Access API
   (showDirectoryPicker, Chrome/Edge sahaja, konteks selamat https)
   minta pengguna pilih folder SEKALI sahaja; handle folder itu disimpan
   dalam IndexedDB (boleh structured-clone) supaya Jana seterusnya tulis
   terus tanpa dialog. Safari/Firefox tiada API ini -> jatuh-balik ZIP.
   Handle disimpan dalam stor "templat" yang sama seperti templat sekolah
   (arcTemplatIDB), di bawah kod khas __FOLDER_SUPL__, + salinan memori
   (arcFolderHandle) supaya fungsi kekal boleh diuji tanpa IndexedDB. */
const ARC_KOD_FOLDER_SUPL="__FOLDER_SUPL__";
let arcFolderHandle=null, arcFolderNama="", arcFolderSumber="";
function arcSokongPasangSenyap(){
  try{ return typeof window!=="undefined" && typeof window.showDirectoryPicker==="function"; }catch(e){ return false; }
}
function arcNamaSandaran(namaFail, tarikh){
  const d=(tarikh && typeof tarikh.getTime==="function") ? tarikh : new Date();
  const p=(n)=>String(n).padStart(2,"0");
  return namaFail+".sandaran-"+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+"-"+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds());
}
async function arcFolderSimpan(handle){
  if(!handle) throw new Error("Tiada folder dipilih.");
  arcFolderHandle=handle; arcFolderNama=handle.name||""; arcFolderSumber="memori";
  const db=await arcTemplatIDB();
  if(db){
    try{
      await new Promise((res, rej)=>{
        try{
          const tx=db.transaction("templat", "readwrite");
          tx.objectStore("templat").put({kod:ARC_KOD_FOLDER_SUPL, handle:handle, nama:handle.name||"", tarikh:new Date().toISOString().slice(0,10)});
          tx.oncomplete=()=>{ arcFolderSumber="idb"; res(true); };
          tx.onerror=()=>rej(new Error("Gagal simpan folder dalam IndexedDB."));
        }catch(e){ rej(e); }
      });
    }catch(e){ /* kekal dalam memori sahaja untuk sesi ini */ }
  }
  return {nama:arcFolderNama, sumber:arcFolderSumber};
}
async function arcFolderBaca(){
  if(arcFolderHandle) return arcFolderHandle;
  const db=await arcTemplatIDB();
  if(!db) return null;
  return new Promise((res)=>{
    try{
      const tx=db.transaction("templat", "readonly");
      const req=tx.objectStore("templat").get(ARC_KOD_FOLDER_SUPL);
      req.onsuccess=()=>{ const r=req.result; if(r && r.handle){ arcFolderHandle=r.handle; arcFolderNama=r.nama||r.handle.name||""; arcFolderSumber="idb"; res(r.handle); } else res(null); };
      req.onerror=()=>res(null);
    }catch(e){ res(null); }
  });
}
async function arcPilihFolderRelief(){
  if(!arcSokongPasangSenyap()){ const e=new Error("Pelayar ini tidak sokong Pasang Senyap (guna Chrome/Edge) — fail diberi sebagai ZIP."); e.arcKod="TIDAK_DISOKONG"; throw e; }
  let handle=null;
  try{ handle=await window.showDirectoryPicker({mode:"readwrite", id:"arc-supl"}); }
  catch(e){ const er=new Error("Pemilih folder dibatalkan — folder tidak ditetapkan. Tekan Jana semula untuk pilih folder, atau tukar ke Muat Turun ZIP."); er.arcKod="PERLU_FOLDER"; throw er; }
  if(!handle){ const er=new Error("Tiada folder dipilih."); er.arcKod="PERLU_FOLDER"; throw er; }
  return handle;
}
async function arcBacaFailFolder(handleFolder, nama){
  const fh=await handleFolder.getFileHandle(nama);
  const f=await fh.getFile();
  if(typeof f.arrayBuffer==="function"){ const ab=await f.arrayBuffer(); return new Uint8Array(ab); }
  if(f instanceof Uint8Array) return f;
  return null;
}
async function arcSandarkanFailFolder(handleFolder, nama, tarikh){
  let lama=null;
  try{ lama=await handleFolder.getFileHandle(nama); }
  catch(e){ if(e && (e.name==="NotFoundError" || /not found/i.test(String((e&&e.message)||"")))) return null; throw e; }
  if(!lama) return null;
  let baitLama=null;
  try{ baitLama=await arcBacaFailFolder(handleFolder, nama); }
  catch(e){ const er=new Error("Fail lama dalam Folder Relief tidak dapat dibaca untuk disandar ("+nama+") — penulisan dibatalkan supaya fail lama tidak rosak."); er.arcKod="SANDARAN_GAGAL"; er.arcLangkah="tulis ke folder Relief"; throw er; }
  if(!baitLama){ const er=new Error("Fail lama dalam Folder Relief tidak dapat dibaca untuk disandar ("+nama+") — penulisan dibatalkan supaya fail lama tidak rosak."); er.arcKod="SANDARAN_GAGAL"; er.arcLangkah="tulis ke folder Relief"; throw er; }
  const namaSandaran=arcNamaSandaran(nama, tarikh);
  try{
    const fhBaru=await handleFolder.getFileHandle(namaSandaran, {create:true});
    const w=await fhBaru.createWritable();
    await w.write(baitLama); await w.close();
  }catch(e){ const er=new Error("Sandaran fail lama gagal ditulis ("+namaSandaran+": "+(e.message||e)+") — penulisan dibatalkan supaya fail lama tidak rosak."); er.arcKod="SANDARAN_GAGAL"; er.arcLangkah="tulis ke folder Relief"; throw er; }
  let semak=null;
  try{ semak=await arcBacaFailFolder(handleFolder, namaSandaran); }catch(e){}
  if(!semak || semak.length!==baitLama.length){ const er=new Error("Sandaran fail lama gagal disahkan ("+namaSandaran+") — penulisan dibatalkan supaya fail lama tidak rosak."); er.arcKod="SANDARAN_GAGAL"; er.arcLangkah="tulis ke folder Relief"; throw er; }
  return namaSandaran;
}
async function arcTulisFailKeFolder(handleFolder, nama, data, tarikh){
  if(!handleFolder || typeof handleFolder.getFileHandle!=="function"){ const er=new Error("Folder Relief tidak menyokong penulisan fail (handle folder tidak sah)."); er.arcKod="TULIS_GAGAL"; er.arcLangkah="tulis ke folder Relief"; throw er; }
  const sandaran=await arcSandarkanFailFolder(handleFolder, nama, tarikh);
  let fh=null;
  try{ fh=await handleFolder.getFileHandle(nama, {create:true}); }
  catch(e){ const er=new Error("Gagal buka fail dalam Folder Relief ("+nama+": "+(e.message||e)+")."); er.arcKod="TULIS_GAGAL"; er.arcLangkah="tulis ke folder Relief"; throw er; }
  try{
    const w=await fh.createWritable();
    await w.write(data); await w.close();
  }catch(e){ const er=new Error("Gagal tulis ke Folder Relief ("+nama+": "+(e.message||e)+") — fail lama anda selamat (sudah disandar dahulu)."); er.arcKod="TULIS_GAGAL"; er.arcLangkah="tulis ke folder Relief"; throw er; }
  let semak=null;
  try{ semak=await arcBacaFailFolder(handleFolder, nama); }catch(e){}
  if(!semak || semak.length!==data.length){ const er=new Error("Tulisan ke Folder Relief gagal disahkan ("+nama+": saiz dibaca "+(semak?semak.length:"?")+" vs jangka "+data.length+")."); er.arcKod="TULIS_GAGAL"; er.arcLangkah="tulis ke folder Relief"; throw er; }
  const shaJangka=arcSha256Hex(data);
  let shaBaca=null;
  try{ shaBaca=arcSha256Hex(semak); }catch(e){}
  if(shaBaca && shaBaca!==shaJangka){ const er=new Error("Tulisan ke Folder Relief gagal disahkan ("+nama+": SHA dibaca tidak sepadan)."); er.arcKod="TULIS_GAGAL"; er.arcLangkah="tulis ke folder Relief"; throw er; }
  return {nama:nama, saiz:data.length, sha:shaJangka, sandaran:sandaran};
}
async function arcPasangSenyap(hasil, pilihan){
  pilihan=pilihan||{};
  if(!hasil || !hasil.spl || !hasil.rox || !hasil.namaRox) throw new Error("Hasil janaan tidak lengkap — jana dahulu dari .roz.");
  let handle=pilihan.handleFolder||arcFolderHandle||null;
  if(!handle){ const e=new Error("Folder Relief belum ditetapkan — pilih folder aSc anda dahulu (sekali sahaja)."); e.arcKod="PERLU_FOLDER"; e.arcLangkah="tulis ke folder Relief"; throw e; }
  if(typeof handle.requestPermission==="function"){
    let kebenaran=null;
    try{ kebenaran=await handle.requestPermission({mode:"readwrite"}); }
    catch(e){ const er=new Error("Kebenaran tulis ke Folder Relief ditolak ("+(e.message||"requestPermission gagal")+")."); er.arcKod="KEBENARAN_DITOLAK"; er.arcLangkah="tulis ke folder Relief"; throw er; }
    if(kebenaran!=="granted"){ const er=new Error("Kebenaran tulis ke Folder Relief ditolak."); er.arcKod="KEBENARAN_DITOLAK"; er.arcLangkah="tulis ke folder Relief"; throw er; }
  }
  const tarikh=pilihan.tarikh||new Date();
  const tulisSpl=await arcTulisFailKeFolder(handle, "main.spl", hasil.spl, tarikh);
  const tulisRox=await arcTulisFailKeFolder(handle, hasil.namaRox, hasil.rox, tarikh);
  return {mod:"senyap", folder:handle.name||"", sandaranSpl:tulisSpl.sandaran||null, sandaranRox:tulisRox.sandaran||null, saizSpl:tulisSpl.saiz, saizRox:tulisRox.saiz, shaSpl:tulisSpl.sha, shaRox:tulisRox.sha};
}
function arcKejayaanSenyapHtml(hasil, pasang, tarikhMula, tarikhAkhir){
  const d=hasil.dataRoz;
  return "<div class=\"berjaya\"><b>Relief siap!</b><br>"
    +"Sekolah: <b>"+arcLoloskHtml(d.sekolah)+"</b><br>"
    +"Tarikh Mula: <b>"+arcFormatTarikh({hari:tarikhMula.getDate(), bulan:tarikhMula.getMonth()+1, tahun:tarikhMula.getFullYear()})+"</b> &nbsp;•&nbsp; Tarikh Akhir: <b>"+arcFormatTarikh({hari:tarikhAkhir.getDate(), bulan:tarikhAkhir.getMonth()+1, tahun:tarikhAkhir.getFullYear()})+"</b><br>"
    +"<span class=\"nota\">Fail relief sudah ditulis ke folder aSc anda ("+arcLoloskHtml(pasang.folder||"folder yang dipilih")+"). Buka aSc Substitution untuk guna relief ini. Fail lama — jika ada — sudah disandar automatik dalam folder yang sama.</span></div>";
}
function arcModHasilDipilih(){
  try{
    const r=document.querySelector('input[name="arcModHasil"]:checked');
    if(r) return r.value;
  }catch(e){}
  return arcSokongPasangSenyap() ? "senyap" : "zip";
}

'''
TEKS = ganti(TEKS, "/* ================= UI: Tab 1 — Hantar .roz Sahaja (v1.2 + Pasang Senyap v1.3) ================= */",
             FUNGSI_V13 + "/* ================= UI: Tab 1 — Hantar .roz Sahaja (v1.2 + Pasang Senyap v1.3) ================= */")

# ---- I. Wayar UI mod hasil + folder dalam arcPasangTabRoz ----
TEKS = ganti(TEKS,
  '  tarikhMula.addEventListener("change", ()=>arcKemasTarikhAkhir(tarikhMula, tarikhAkhir));\n  failRoz.addEventListener("change", async ()=>{',
  '  tarikhMula.addEventListener("change", ()=>arcKemasTarikhAkhir(tarikhMula, tarikhAkhir));\n'
  '  /* v1.3 — Mod hasil + Folder Relief (Pasang Senyap) */\n'
  '  const radioSenyap=document.getElementById("arcModSenyap");\n'
  '  const radioZip=document.getElementById("arcModZip");\n'
  '  const notaMod=document.getElementById("notaModHasil");\n'
  '  const kotakFolder=document.getElementById("kotakTetapkanFolder");\n'
  '  const btnFolder=document.getElementById("btnTetapkanFolder");\n'
  '  const btnTukarFolder=document.getElementById("btnTukarFolder");\n'
  '  const namaFolderEl=document.getElementById("namaFolderRelief");\n'
  '  function arcKemasModUI(){\n'
  '    const sokong=arcSokongPasangSenyap();\n'
  '    radioSenyap.disabled=!sokong;\n'
  '    kotakFolder.style.display=(radioZip.checked?"none":"");\n'
  '    notaMod.textContent=sokong ? (radioSenyap.checked ? "Mod Pasang Senyap: fail ditulis terus ke Folder Relief yang ditetapkan — tiada muat turun, tiada nama fail untuk diingati." : "Mod ZIP: fail diberi sebagai ZIP seperti biasa.") : "Pelayar ini tidak sokong Pasang Senyap (guna Chrome/Edge) — fail diberi sebagai ZIP.";\n'
  '    btnJana.textContent=(radioSenyap.checked && sokong) ? "Jana — Pasang ke Folder aSc" : "Jana & Muat Turun ZIP";\n'
  '  }\n'
  '  radioSenyap.addEventListener("change", arcKemasModUI);\n'
  '  radioZip.addEventListener("change", arcKemasModUI);\n'
  '  if(arcSokongPasangSenyap()) radioSenyap.checked=true; else radioZip.checked=true;\n'
  '  arcKemasModUI();\n'
  '  async function arcKemasFolderUI(){\n'
  '    const h=await arcFolderBaca();\n'
  '    if(h){ namaFolderEl.textContent=h.name||"Folder dipilih"; btnTukarFolder.style.display=""; btnFolder.textContent="Tukar Folder Relief"; }\n'
  '    return h;\n'
  '  }\n'
  '  async function arcPilihFolderUI(){\n'
  '    try{\n'
  '      const h=await arcPilihFolderRelief();\n'
  '      await arcFolderSimpan(h);\n'
  '      namaFolderEl.textContent=h.name||"Folder dipilih"; btnTukarFolder.style.display=""; btnFolder.textContent="Tukar Folder Relief";\n'
  '      arcTunjukStatus(status, "berjaya", "Folder Relief ditetapkan: "+arcLoloskHtml(h.name||"")+" — ia akan diingati untuk Jana seterusnya.");\n'
  '    }catch(e){ arcTunjukStatus(status, "ralat", e.message); }\n'
  '  }\n'
  '  btnFolder.addEventListener("click", arcPilihFolderUI);\n'
  '  btnTukarFolder.addEventListener("click", arcPilihFolderUI);\n'
  '  arcKemasFolderUI();\n'
  '  failRoz.addEventListener("change", async ()=>{')

# ---- J. Handler btnJana baharu (async, mod senyap / ZIP) ----
LAMA_JANA = '''  btnJana.addEventListener("click", ()=>{
    bukti.innerHTML=""; status.innerHTML=""; arcHasilRoz=null; btnMuat.disabled=true;
    try{
      if(!arcRozUtama) throw new Error("Muat naik fail .roz dahulu.");
      const t=arcInputKeTarikhKetat(tarikhMula.value);
      if(!t) throw new Error("Tarikh Mula tidak sah — pilih tarikh yang betul dari kalendar (cth 29/2 hanya pada tahun lompat).");
      const hasil=arcJanaDariRoz(arcRozUtama, t);
      arcHasilRoz=hasil;
      bukti.innerHTML=arcBuktiJanaHtml(hasil);
      btnMuat.disabled=false;
    }catch(e){ arcTunjukRalatDenganLaporan(bukti, "<b>DIBATALKAN / DISEKAT:</b> "+e.message+" Tiada fail diserahkan.", {namaFail:arcNamaRozUtama||"tiada", rozBait:arcRozUtama, langkah:"jana main.spl + .rox dari .roz", fungsi:"arcJanaDariRoz", ralat:e, dataSepara:arcDataRozUtama}); }
  });'''
BARU_JANA = '''  btnJana.addEventListener("click", async ()=>{
    bukti.innerHTML=""; status.innerHTML=""; arcHasilRoz=null; btnMuat.disabled=true; btnMuat.classList.add("sembunyi");
    let t=null, hasil=null;
    try{
      if(!arcRozUtama) throw new Error("Muat naik fail .roz dahulu.");
      t=arcInputKeTarikhKetat(tarikhMula.value);
      if(!t) throw new Error("Tarikh Mula tidak sah — pilih tarikh yang betul dari kalendar (cth 29/2 hanya pada tahun lompat).");
      hasil=arcJanaDariRoz(arcRozUtama, t);
      arcHasilRoz=hasil;
    }catch(e){ arcTunjukRalatDenganLaporan(bukti, "<b>DIBATALKAN / DISEKAT:</b> "+e.message+" Tiada fail diserahkan.", {namaFail:arcNamaRozUtama||"tiada", rozBait:arcRozUtama, langkah:"jana main.spl + .rox dari .roz", fungsi:"arcJanaDariRoz", ralat:e, dataSepara:arcDataRozUtama}); return; }
    const mod=arcModHasilDipilih();
    if(mod==="zip" || !arcSokongPasangSenyap()){
      bukti.innerHTML=arcBuktiJanaHtml(hasil);
      btnMuat.classList.remove("sembunyi"); btnMuat.disabled=false;
      if(mod==="senyap") arcTunjukStatus(status, "amaran", "Pelayar ini tidak sokong Pasang Senyap — fail diberi sebagai ZIP. Guna Chrome/Edge untuk Pasang Senyap.");
      return;
    }
    // Mod Pasang Senyap: tulis terus ke Folder Relief.
    try{
      let handle=await arcFolderBaca();
      if(!handle){
        handle=await arcPilihFolderRelief();
        if(handle) await arcFolderSimpan(handle);
        await arcKemasFolderUI();
      }
      const pasang=await arcPasangSenyap(hasil, {handleFolder:handle});
      const akhir=arcTarikhAkhir(t);
      status.className="berjaya";
      status.innerHTML=arcKejayaanSenyapHtml(hasil, pasang, t, akhir);
      bukti.innerHTML="";
    }catch(e){
      if(e && (e.arcKod==="KEBENARAN_DITOLAK" || e.arcKod==="PERLU_FOLDER")){
        // Jatuh-balik ZIP + beritahu sebabnya (fail relief sudah siap dan lulus semua semakan).
        try{
          const zip=arcBinaZip([{nama:"main.spl", data:hasil.spl}, {nama:hasil.namaRox, data:hasil.rox}]);
          const namaZip="Relief-"+(hasil.dataRoz.namaPendek||"SEKOLAH")+"-"+arcTarikhKeInput(new Date())+".zip";
          arcMuatTurun(namaZip, zip, "application/zip");
          bukti.innerHTML=arcBuktiJanaHtml(hasil);
          btnMuat.classList.remove("sembunyi"); btnMuat.disabled=false;
          arcTunjukStatus(status, "amaran", "Pasang Senyap tidak dapat diteruskan: "+e.message+" Fail diberi sebagai ZIP sebaliknya — fail relief anda sudah siap dan selamat.");
        }catch(eZip){ arcTunjukRalatDenganLaporan(status, eZip.message, {namaFail:arcNamaRozUtama||"tiada", rozBait:arcRozUtama, langkah:"jana ZIP (jatuh-balik Pasang Senyap)", fungsi:"arcBinaZip", ralat:eZip, dataSepara:arcDataRozUtama}); }
        return;
      }
      arcTunjukRalatDenganLaporan(bukti, "<b>Pasang Senyap GAGAL:</b> "+e.message+" Tiada fail ditulis ganti — fail lama anda selamat.", {namaFail:arcNamaRozUtama||"tiada", rozBait:arcRozUtama, langkah:"tulis ke folder Relief", fungsi:"arcPasangSenyap", ralat:e, dataSepara:arcDataRozUtama});
    }
  });'''
TEKS = ganti(TEKS, LAMA_JANA, BARU_JANA)

# ---- K. Eksport ARC1 ----
TEKS = ganti(TEKS,
  '  templatSkSelamaB64:ARC_TEMPLAT_SK_SELAMA_B64, templatSkSelamaSha:ARC_TEMPLAT_SK_SELAMA_SHA\n};',
  '  templatSkSelamaB64:ARC_TEMPLAT_SK_SELAMA_B64, templatSkSelamaSha:ARC_TEMPLAT_SK_SELAMA_SHA,\n'
  '  pasangSenyap:arcPasangSenyap, sokongPasangSenyap:arcSokongPasangSenyap,\n'
  '  simpanFolder:arcFolderSimpan, bacaFolder:arcFolderBaca, pilihFolder:arcPilihFolderRelief,\n'
  '  namaSandaran:arcNamaSandaran, tulisFailKeFolder:arcTulisFailKeFolder,\n'
  '  bacaFailFolder:arcBacaFailFolder, sandarkanFailFolder:arcSandarkanFailFolder,\n'
  '  kejayaanSenyapHtml:arcKejayaanSenyapHtml, modHasilDipilih:arcModHasilDipilih,\n'
  '  folderSemasa:function(){ return {handle:arcFolderHandle, nama:arcFolderNama, sumber:arcFolderSumber}; }\n};')

io.open(P, "w", encoding="utf-8").write(TEKS)

# ---- L. sw.js ----
sw = io.open(SW, encoding="utf-8").read()
assert sw.count("arc-relief-v1-2-2") == 1
sw = sw.replace("arc-relief-v1-2-2", "arc-relief-v1-3")
io.open(SW, "w", encoding="utf-8").write(sw)

print("PATCH v1.3 OK — index.html %d baris" % TEKS.count("\n"))
