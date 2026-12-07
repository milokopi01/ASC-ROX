#!/usr/bin/env python3
"""Patch v1.2 -> v1.2.1 (Penukar Relief aSc): label tahun sesi + penanda GURU/KELAS <PENDIK>;.
Semua penggantian berasaskan rentetan TEPAT; setiap satu disahkan bilangan kemunculan.
Jalankan dari mana-mana: python3 patch_v121.py
"""
import io, sys

P = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v1.2.1/index.html"
SW = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v1.2.1/sw.js"

def ganti(teks, lama, baru, jangka, nama):
    n = teks.count(lama)
    assert n == jangka, f"{nama}: dijangka {jangka} kemunculan, jumpa {n}"
    return teks.replace(lama, baru)

s = io.open(P, encoding="utf-8").read()

# 1) Tahun sesi "YYYY/YYYY" / "YYYY-YYYY" — 2 tempat (arcHuraiRoz + arcBacaInfoRoz)
lama_tahun = """  let tahun="";
  { const j=j1167[0], n=rozBait[j+5]; tahun=arcBaitKeTeks(rozBait, j+6, n); }
  if(!/^\\d{4}$/.test(tahun)){
    throw new Error("Tahun dalam fail .roz tidak sah (“"+tahun+"”). Fail mungkin rosak.");
  }"""
baru_tahun = """  let tahun="";
  let tahunLabel=""; // v1.2.1: label tahun mentah selepas #1167 (cth "2026/2027") — untuk paparan/amaran
  { const j=j1167[0], n=rozBait[j+5]; tahunLabel=arcBaitKeTeks(rozBait, j+6, n); tahun=tahunLabel; }
  // v1.2.1: terima label tahun sesi "YYYY/YYYY" atau "YYYY-YYYY" (cth SMK Jitra
  // "2026/2027") — tahun = 4 digit pertama. Format lain tetap ditolak.
  { const m=/^(\\d{4})([\\/-])\\d{4}$/.exec(tahunLabel); if(m) tahun=m[1]; }
  if(!/^\\d{4}$/.test(tahun)){
    throw new Error("Tahun dalam fail .roz tidak sah (“"+tahunLabel+"”). Fail mungkin rosak.");
  }"""
s = ganti(s, lama_tahun, baru_tahun, 1, "blok tahun (arcHuraiRoz)")

# 1b) Tahun sesi dalam arcBacaInfoRoz (bentuk satu baris)
lama_tahun_info = """  let tahun="";
  { const j=j1167[0], n=rozBait[j+5]; tahun=arcBaitKeTeks(rozBait, j+6, n); }
  if(!/^\\d{4}$/.test(tahun)) throw new Error("Tahun dalam fail .roz tidak sah (“"+tahun+"”). Fail mungkin rosak.");"""
baru_tahun_info = """  let tahun="";
  let tahunLabel=""; // v1.2.1: label tahun mentah selepas #1167 (cth "2026/2027")
  { const j=j1167[0], n=rozBait[j+5]; tahunLabel=arcBaitKeTeks(rozBait, j+6, n); tahun=tahunLabel; }
  { const m=/^(\\d{4})([\\/-])\\d{4}$/.exec(tahunLabel); if(m) tahun=m[1]; } // v1.2.1: label sesi "YYYY/YYYY" diterima
  if(!/^\\d{4}$/.test(tahun)) throw new Error("Tahun dalam fail .roz tidak sah (“"+tahunLabel+"”). Fail mungkin rosak.");"""
s = ganti(s, lama_tahun_info, baru_tahun_info, 1, "blok tahun (arcBacaInfoRoz)")

# 2) Fungsi pembantu nama pendek dari penanda — sebelum "Hurai .roz"
lama_hurai = "/* ================= Hurai .roz ================= */"
baru_hurai = """/* v1.2.1: nama pendek sekolah dari penanda "GURU <TEKS>;" / "KELAS <TEKS>;"
   (cth "GURU SMKJ;" -> "SMKJ"). TEKS 2-30 aksara, tanpa ruang/';' — sandaran
   bila corak "|NAMA - KELAS;" tiada dalam fail. */
function arcNamaPendekDariPenanda(rozBait){
  const cari=(t)=>arcCariSemua(rozBait, arcBaitCorak(t));
  for(const awalan of ["GURU ", "KELAS "]){
    for(const j of cari(awalan)){
      let k=j+awalan.length, t="", sah=true;
      while(k<rozBait.length && rozBait[k]!==0x3B && t.length<30){
        const c=rozBait[k];
        if(c===0x20 || c<0x21 || c>0x7E){ sah=false; break; }
        t+=String.fromCharCode(c); k++;
      }
      if(sah && k<rozBait.length && rozBait[k]===0x3B && t.length>=2 && t.length<=30) return t;
    }
  }
  return "";
}

/* ================= Hurai .roz ================= */"""
s = ganti(s, lama_hurai, baru_hurai, 1, "pembantu nama pendek")

# 3) Sandaran nama pendek dalam arcHuraiRoz (sebelum "const subjek=[]")
lama_np = """      if(teks.length>=2 && teks.length<=60){ namaPendek=teks; break; }
    }
  }
  const subjek=[];"""
baru_np = """      if(teks.length>=2 && teks.length<=60){ namaPendek=teks; break; }
    }
  }
  // v1.2.1: sandaran — fail yang penandanya "GURU <PENDIK>;" / "KELAS <PENDIK>;"
  // (cth SMK Jitra "GURU SMKJ;") tiada corak " - KELAS;". Ambil TEKS pertama.
  if(!namaPendek) namaPendek=arcNamaPendekDariPenanda(rozBait);
  const subjek=[];"""
s = ganti(s, lama_np, baru_np, 1, "sandaran nama pendek (hurai)")

# 4) Guru: penanda "GURU <PENDIK>;" sebagai tambahan kepada "GURU;"
lama_guru = """  const guru=[];
  for(const j of cari("GURU;")){
    const r=arcCariPasangan(rozBait, j+5);
    if(r) guru.push(r);
  }"""
baru_guru = """  const guru=[];
  for(const j of cari("GURU;")){
    const r=arcCariPasangan(rozBait, j+5);
    if(r) guru.push(r);
  }
  // v1.2.1: penanda "GURU <PENDIK>;" (cth SMK Jitra "GURU SMKJ;" x81) —
  // struktur rekod SELEPAS penanda SAMA dengan "GURU;" (01 00 00 00 01 00
  // 00 00 + ID 8 bait + pasangan 0x02), jadi arcCariPasangan yang sama
  // digunakan. Awalan 01 00 00 00 01 disemak supaya hanya penanda rekod
  // sebenar diambil. Tiada kiraan dua kali: "GURU;" dan "GURU " adalah
  // jujukan bait yang berbeza.
  for(const j of cari("GURU ")){
    let k=j+5, t="";
    while(k<rozBait.length && rozBait[k]!==0x3B && t.length<30){
      const c=rozBait[k];
      if(c===0x20 || c<0x21 || c>0x7E){ t=""; break; }
      t+=String.fromCharCode(c); k++;
    }
    if(!t || t.length<2 || k>=rozBait.length || rozBait[k]!==0x3B) continue;
    const mula=k+1;
    if(!(rozBait[mula]===0x01 && rozBait[mula+1]===0x00 && rozBait[mula+2]===0x00 && rozBait[mula+3]===0x00 && rozBait[mula+4]===0x01)) continue;
    const r=arcCariPasangan(rozBait, mula);
    if(r) guru.push(r);
  }"""
s = ganti(s, lama_guru, baru_guru, 1, "gelung guru")

# 5) Bilik: terima "KELAS;" / "KELAS <PENDIK>;" terus selepas "3|", kekal laluan lama
lama_bilik = """  const bilik=[];
  for(const j of cari("3|")){
    if(arcBaitKeTeks(rozBait, j+3, 40).indexOf("KELAS;")<0) continue; // v1.2: dilonggarkan — fail Jun guna "3|KELAS KELAS;" tanpa " - "
    const k=cari("KELAS;").find(x=>x>j && x<j+60);
    if(k===undefined) continue;
    const r=arcCariPasangan(rozBait, k+6);
    if(r) bilik.push(r);
  }"""
baru_bilik = """  const bilik=[];
  for(const j of cari("3|")){
    const teks=arcBaitKeTeks(rozBait, j+3, 40);
    let hujung=-1;
    if(teks.indexOf("KELAS;")===0) hujung=j+3+6;
    else { const m=/^KELAS [^;]{2,30};/.exec(teks); if(m) hujung=j+3+m[0].length; } // v1.2.1: "3|KELAS SMKJ;"
    if(hujung<0){
      // Laluan lama (SK SELAMA "3|SK SELAMA - KELAS;", Jun "3|KELAS KELAS;"):
      if(teks.indexOf("KELAS;")<0) continue;
      const k=cari("KELAS;").find(x=>x>j && x<j+60);
      if(k===undefined) continue;
      hujung=k+6;
    }
    const r=arcCariPasangan(rozBait, hujung);
    if(r) bilik.push(r);
  }"""
s = ganti(s, lama_bilik, baru_bilik, 1, "gelung bilik")

# 6) Pulangan arcHuraiRoz: sertakan tahunLabel
lama_ret = '  return { sekolah, tahun, namaPendek, guru, subjek, kelas, bilik, rozBait }; // v1.2 (semakan grid): bait .roz asal disertakan supaya arcBinaSpl boleh baca grid 6 dari rekod kelas'
baru_ret = '  return { sekolah, tahun, tahunLabel, namaPendek, guru, subjek, kelas, bilik, rozBait }; // v1.2 (semakan grid): bait .roz asal disertakan supaya arcBinaSpl boleh baca grid 6 dari rekod kelas; v1.2.1: tahunLabel = label mentah #1167 (cth "2026/2027")'
s = ganti(s, lama_ret, baru_ret, 1, "pulangan hurai")

# 7) arcBinaRox: jangan tulis 4 bait ke dalam label bukan-4-aksara
lama_rox = """  const thn=String(tahunBaru);
  if(!/^\\d{4}$/.test(thn)) throw new Error("Tahun baharu untuk .rox tidak sah.");
  for(let i=0;i<4;i++) salinan[j[0]+6+i]=thn.charCodeAt(i);
  return salinan;
}"""
baru_rox = """  const thn=String(tahunBaru);
  if(!/^\\d{4}$/.test(thn)) throw new Error("Tahun baharu untuk .rox tidak sah.");
  // v1.2.1: JANGAN tulis 4 bait ke dalam label bukan-4-aksara (cth label sesi
  // "2026/2027") — pulangkan salinan tanpa ubah supaya label tidak rosak.
  if(salinan[j[0]+5]!==4) return salinan;
  for(let i=0;i<4;i++) salinan[j[0]+6+i]=thn.charCodeAt(i);
  return salinan;
}"""
s = ganti(s, lama_rox, baru_rox, 1, "arcBinaRox")

# 8) arcTampalTahunRox: mesej amaran sebut label sebenar + tiada perubahan bila 4 digit pertama sama
lama_tmp = """  if(salinan[j+5]!==4) return {rox:salinan, berubah:false, offset:-1, tahunLama:"", tahunBaru:thn, amaran:"Panjang label tahun selepas #1167 bukan 4 — .rox disalin tanpa perubahan."};"""
baru_tmp = """  if(salinan[j+5]!==4){
    // v1.2.1: label sesi (cth "2026/2027") — sebut label sebenar; bila 4 digit
    // pertama sama dengan tahun sasaran, tiada perubahan diperlukan langsung.
    const label=arcBaitKeTeks(salinan, j+6, salinan[j+5]);
    const m=/^(\\d{4})[\\/-]\\d{4}$/.exec(label);
    if(m && m[1]===thn) return {rox:salinan, berubah:false, offset:j+6, tahunLama:label, tahunBaru:thn, amaran:"Label tahun sesi \\u201c"+label+"\\u201d sudah bermula dengan tahun sasaran "+thn+" — tiada perubahan diperlukan, .rox disalin tanpa ubah."};
    return {rox:salinan, berubah:false, offset:j+6, tahunLama:label, tahunBaru:thn, amaran:"Label tahun selepas #1167 bukan 4 digit (\\u201c"+label+"\\u201d) — .rox disalin tanpa perubahan supaya label sesi tidak rosak."};
  }"""
s = ganti(s, lama_tmp, baru_tmp, 1, "amaran tampal tahun")

# 9) arcBacaInfoRoz: sandaran nama pendek + pulangan tahunLabel
lama_info_throw = """  if(!namaPendek) throw new Error("Nama pendek sekolah tidak dapat dibaca dari fail .roz (corak “|NAMA - KELAS;” tidak dijumpai).");"""
baru_info_throw = """  if(!namaPendek) namaPendek=arcNamaPendekDariPenanda(rozBait); // v1.2.1: sandaran penanda "GURU <TEKS>;" / "KELAS <TEKS>;"
  if(!namaPendek) throw new Error("Nama pendek sekolah tidak dapat dibaca dari fail .roz (corak “|NAMA - KELAS;” tidak dijumpai).");"""
s = ganti(s, lama_info_throw, baru_info_throw, 1, "sandaran nama pendek (info)")
lama_info_ret = "  return {sekolah:sekolah, tahun:tahun, namaPendek:namaPendek};"
baru_info_ret = "  return {sekolah:sekolah, tahun:tahun, tahunLabel:tahunLabel, namaPendek:namaPendek};"
s = ganti(s, lama_info_ret, baru_info_ret, 1, "pulangan info")

# 10) Paparan label sesi dalam UI (jadual bukti + info utama)
lama_bukti = """+"<tr><td>Sekolah</td><td><b>"+d.sekolah+"</b> ("+d.tahun+") — "+kiraan+"</td></tr>\""""
baru_bukti = """+"<tr><td>Sekolah</td><td><b>"+d.sekolah+"</b> ("+d.tahun+(d.tahunLabel && d.tahunLabel!==d.tahun ? " — label sesi "+d.tahunLabel : "")+") — "+kiraan+"</td></tr>\""""
s = ganti(s, lama_bukti, baru_bukti, 1, "baris bukti sekolah")
lama_utama = """      document.getElementById("infoRozUtamaTahun").textContent=data.tahun;"""
baru_utama = """      document.getElementById("infoRozUtamaTahun").textContent=data.tahun+(data.tahunLabel && data.tahunLabel!==data.tahun ? " ("+data.tahunLabel+")" : "");"""
s = ganti(s, lama_utama, baru_utama, 1, "info tahun utama")

# 11) Komen kepala versi + nota v1.2.1
lama_komen = """/* Penukar Relief aSc v1.2 — Hantar .roz Sahaja.
   Gabungan v1.0 + v1.1: pembina main.spl dari .roz (arcHuraiRoz /
   arcBinaSpl / arcBinaRox, v1.0) dimasukkan SEMULA sebagai aliran UTAMA,
   dengan SATU pembaikan: hurai bilik dilonggarkan ("KELAS;" dalam 40
   bait, bukan " - KELAS;" dalam 37 bait) supaya fail Jun dikesan 11 bilik.
   Laluan tampal-tarikh v1.1 (arcTampalTarikhSpl / arcTampalTahunRox)
   dikekalkan penuh sebagai LALUAN KEDUA + sandaran Portal.
   Semakan grid v1.2: sasaran Mod A kini fail asal seller ff42 (bukan
   d0ec) — grid 6 dari rekod kelas .roz + int32[2]=34 (FORMAT.md §13). */"""
baru_komen = """/* Penukar Relief aSc v1.2.1 — Hantar .roz Sahaja.
   Gabungan v1.0 + v1.1: pembina main.spl dari .roz (arcHuraiRoz /
   arcBinaSpl / arcBinaRox, v1.0) dimasukkan SEMULA sebagai aliran UTAMA,
   dengan SATU pembaikan: hurai bilik dilonggarkan ("KELAS;" dalam 40
   bait, bukan " - KELAS;" dalam 37 bait) supaya fail Jun dikesan 11 bilik.
   Laluan tampal-tarikh v1.1 (arcTampalTarikhSpl / arcTampalTahunRox)
   dikekalkan penuh sebagai LALUAN KEDUA + sandaran Portal.
   Semakan grid v1.2: sasaran Mod A kini fail asal seller ff42 (bukan
   d0ec) — grid 6 dari rekod kelas .roz + int32[2]=34 (FORMAT.md §13).
   v1.2.1: label tahun sesi "YYYY/YYYY" (SMK Jitra "2026/2027") diterima —
   tahun = 4 digit pertama; penanda "GURU <PENDIK>;" / "KELAS <PENDIK>;"
   dihurai; nama pendek dari penanda; arcBinaRox tidak tulis ke dalam
   label bukan-4-aksara. */"""
s = ganti(s, lama_komen, baru_komen, 1, "komen kepala")

# 12) Rentetan versi yang dipaparkan
for lama, baru, nama in [
    ("<title>Penukar Relief aSc — Hantar .roz Sahaja (v1.2)</title>",
     "<title>Penukar Relief aSc — Hantar .roz Sahaja (v1.2.1)</title>", "tajuk"),
    ("<p><b>Hantar .roz Sahaja (v1.2)</b>",
     "<p><b>Hantar .roz Sahaja (v1.2.1)</b>", "kepala tab"),
    ("Penukar Relief aSc v1.2 — Hantar .roz Sahaja &nbsp;•&nbsp;",
     "Penukar Relief aSc v1.2.1 — Hantar .roz Sahaja &nbsp;•&nbsp;", "kaki"),
    ("<!-- ============ TAB 1: HANTAR .roz SAHAJA (aliran utama v1.2) ============ -->",
     "<!-- ============ TAB 1: HANTAR .roz SAHAJA (aliran utama v1.2.1) ============ -->", "komen tab"),
]:
    s = ganti(s, lama, baru, 1, nama)

io.open(P, "w", encoding="utf-8").write(s)

# 13) sw.js — cache baharu
w = io.open(SW, encoding="utf-8").read()
w = ganti(w, "/* Penukar Relief aSc v1.2 — Service Worker (luar talian untuk Hantar .roz Sahaja) */",
          "/* Penukar Relief aSc v1.2.1 — Service Worker (luar talian untuk Hantar .roz Sahaja) */", 1, "sw komen")
w = ganti(w, "const ARC_CACHE = 'arc-relief-v1-2';",
          "const ARC_CACHE = 'arc-relief-v1-2-1';", 1, "sw cache")
io.open(SW, "w", encoding="utf-8").write(w)

print("PATCH v1.2.1 SIAP — semua penggantian disahkan.")
