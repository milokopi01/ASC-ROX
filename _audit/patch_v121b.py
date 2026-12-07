#!/usr/bin/env python3
"""Patch v1.2.1 (pusingan 2): imbasan pasangan TANPA awalan 0x02.
Penemuan: rekod varian SMK Jitra (guru/bilik/sebahagian subjek) TIADA bait
0x02 sebelum bait panjang nama — arcCariPasangan (pas 1) gagal (guru 15/81)
atau tersalah ambil pasangan rekod JIRAN dalam 400 bait (2 subjek, 3 bilik,
1 guru pendua). Imbasan tanpa-0x02 (semakan ketat) betul untuk SEMUA rekod
ketiga-tiga fail (disahkan Python bebas: SK SELAMA 18/25/11, Jun 25/11,
Jitra 81/42/35 — semua sama dengan pas 1 di mana pas 1 betul).
Semua penggantian berasaskan rentetan TEPAT dengan bilangan disahkan.
"""
import io

P = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v1.2.1/index.html"

def ganti(teks, lama, baru, jangka, nama):
    n = teks.count(lama)
    assert n == jangka, f"{nama}: dijangka {jangka} kemunculan, jumpa {n}"
    return teks.replace(lama, baru)

s = io.open(P, encoding="utf-8").read()

# 1) Fungsi baharu arcCariPasanganTanpa02 — selepas arcCariPasangan, sebelum pembantu nama pendek
lama_fn = """/* v1.2.1: nama pendek sekolah dari penanda "GURU <TEKS>;" / "KELAS <TEKS>;"
   (cth "GURU SMKJ;" -> "SMKJ"). TEKS 2-30 aksara, tanpa ruang/';' — sandaran
   bila corak "|NAMA - KELAS;" tiada dalam fail. */"""
baru_fn = """/* v1.2.1: cari pasangan TANPA awalan 0x02 — rekod varian (cth SMK Jitra:
   guru & bilik, sebahagian subjek) tiada bait 0x02 sebelum bait panjang
   nama; pasangan [panjang][nama][panjang][pendek] terus selepas bait
   sifar. Hanya ~14/81 rekod guru Jitra ada 0x02; arcCariPasangan (pas 1)
   gagal (15/81) atau tersalah ambil pasangan rekod JIRAN dalam 400 bait
   (2 subjek, 3 bilik, 1 guru pendua MUAZ). Pengesahan lebih ketat:
   aksara ASCII 0x20-0x7E sahaja, bait sebelum panjang mestilah 0x00 atau
   0x02, bait selepas nama pendek mestilah 0x00 — kawasan awalan/ID tidak
   boleh lulus semakan ini, dan pasangan sebenar sentiasa yang pertama
   (guru +43, bilik +44 dari mula rekod). Nama pendek boleh sepanjang
   nama penuh (cth "PENDIDIKAN JASMANI DAN KESIHATAN" 32 aksara, panjang
   0x20) — had n2 = 80 seperti pas 1. */
function arcCariPasanganTanpa02(bait, mula, had){
  had = had || 400;
  const akhir = Math.min(bait.length, mula+had);
  for(let i=mula;i<akhir;i++){
    if(i>0 && bait[i-1]!==0x00 && bait[i-1]!==0x02) continue;
    const n1=bait[i];
    if(n1<2 || n1>80 || i+1+n1>=bait.length) continue;
    let ok=true;
    for(let k=0;k<n1;k++){ const c=bait[i+1+k]; if(c<0x20 || c>0x7E){ ok=false; break; } }
    if(!ok) continue;
    const q=i+1+n1;
    if(q>=bait.length) continue;
    const n2=bait[q];
    if(n2<1 || n2>80 || q+1+n2>=bait.length) continue;
    for(let k=0;k<n2;k++){ const c=bait[q+1+k]; if(c<0x20 || c>0x7E){ ok=false; break; } }
    if(!ok) continue;
    if(bait[q+1+n2]!==0x00) continue; // selepas nama pendek mestilah bait sifar
    return { nama: arcBaitKeTeks(bait, i+1, n1), pendek: arcBaitKeTeks(bait, q+1, n2) };
  }
  return null;
}

/* v1.2.1: nama pendek sekolah dari penanda "GURU <TEKS>;" / "KELAS <TEKS>;"
   (cth "GURU SMKJ;" -> "SMKJ"). TEKS 2-30 aksara, tanpa ruang/';' — sandaran
   bila corak "|NAMA - KELAS;" tiada dalam fail. */"""
s = ganti(s, lama_fn, baru_fn, 1, "fungsi tanpa-0x02")

# 2) Gelung guru "GURU;" — imbasan tanpa-0x02 dahulu, pas 1 sebagai sandaran
lama_g1 = """  const guru=[];
  for(const j of cari("GURU;")){
    const r=arcCariPasangan(rozBait, j+5);
    if(r) guru.push(r);
  }"""
baru_g1 = """  const guru=[];
  for(const j of cari("GURU;")){
    // v1.2.1: imbasan tanpa-0x02 DAHULU (sama hasil untuk SK SELAMA 18/18) —
    // rekod varian tanpa 0x02 boleh disalah-baca oleh arcCariPasangan
    // (pasangan rekod jiran dalam 400 bait). Pas 1 hanya sandaran.
    const r=arcCariPasanganTanpa02(rozBait, j+5) || arcCariPasangan(rozBait, j+5);
    if(r) guru.push(r);
  }"""
s = ganti(s, lama_g1, baru_g1, 1, "gelung guru GURU;")

# 3) Gelung guru "GURU <PENDIK>;" — guna imbasan tanpa-0x02 dahulu (bukan pas 1 sahaja)
lama_g2 = """  // v1.2.1: penanda "GURU <PENDIK>;" (cth SMK Jitra "GURU SMKJ;" x81) —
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
baru_g2 = """  // v1.2.1: penanda "GURU <PENDIK>;" (cth SMK Jitra "GURU SMKJ;" x81) —
  // struktur rekod SELEPAS penanda SAMA dengan "GURU;" (01 00 00 00 01 00
  // 00 00 + ID 8 bait + pasangan), TETAPI kebanyakan rekod Jitra TIADA
  // awalan 0x02 sebelum nama (hanya ~14/81 ada) — jadi imbasan tanpa-0x02
  // digunakan DAHULU (81/81 betul, 81 nama unik); pas 1 hanya sandaran.
  // Awalan 01 00 00 00 01 disemak supaya hanya penanda rekod sebenar
  // diambil. Tiada kiraan dua kali: "GURU;" dan "GURU " adalah jujukan
  // bait yang berbeza.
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
    const r=arcCariPasanganTanpa02(rozBait, mula) || arcCariPasangan(rozBait, mula);
    if(r) guru.push(r);
  }"""
s = ganti(s, lama_g2, baru_g2, 1, "gelung guru GURU X;")

# 4) Gelung subjek — imbasan tanpa-0x02 dahulu (2 subjek Jitra disalah-baca oleh pas 1)
lama_s = """  const subjek=[];
  for(const j of cari("#3375")){
    const r=arcCariPasangan(rozBait, j+5);
    if(r) subjek.push(r);
  }"""
baru_s = """  const subjek=[];
  for(const j of cari("#3375")){
    // v1.2.1: imbasan tanpa-0x02 DAHULU — 2 subjek Jitra (BACAAN YASSIN,
    // PERHIMPUNAN) tiada 0x02 dan pas 1 tersalah ambil subjek rekod
    // berikutnya (SOLAT, SEJARAH 3). Sama hasil untuk SK SELAMA 25/25.
    const r=arcCariPasanganTanpa02(rozBait, j+5) || arcCariPasangan(rozBait, j+5);
    if(r) subjek.push(r);
  }"""
s = ganti(s, lama_s, baru_s, 1, "gelung subjek")

# 5) Gelung bilik — betulkan j+3 -> j+2 (teks "KELAS" terpotong jadi "ELAS")
#    + imbasan tanpa-0x02 dahulu (3 bilik Jitra disalah-baca oleh pas 1)
lama_b = """  const bilik=[];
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
baru_b = """  const bilik=[];
  for(const j of cari("3|")){
    // v1.2.1: teks dibaca dari j+2 (bukan j+3) — "3|" hanya 2 bait, jadi
    // j+3 memotong huruf pertama ("KELAS" jadi "ELAS") dan penanda
    // "KELAS SMKJ;" tidak pernah sepadan (bilik Jitra = 0 sebelum ini).
    const teks=arcBaitKeTeks(rozBait, j+2, 40);
    let hujung=-1;
    if(teks.indexOf("KELAS;")===0) hujung=j+2+6;
    else { const m=/^KELAS [^;]{2,30};/.exec(teks); if(m) hujung=j+2+m[0].length; } // v1.2.1: "3|KELAS SMKJ;"
    if(hujung<0){
      // Laluan lama (SK SELAMA "3|SK SELAMA - KELAS;", Jun "3|KELAS KELAS;"):
      if(teks.indexOf("KELAS;")<0) continue;
      const k=cari("KELAS;").find(x=>x>j && x<j+60);
      if(k===undefined) continue;
      hujung=k+6;
    }
    // v1.2.1: imbasan tanpa-0x02 DAHULU — 3 bilik Jitra (MF1/MF5/MF6)
    // disalah-baca oleh pas 1 (MF2/MF7). Sama hasil untuk SK SELAMA 11/11.
    const r=arcCariPasanganTanpa02(rozBait, hujung) || arcCariPasangan(rozBait, hujung);
    if(r) bilik.push(r);
  }"""
s = ganti(s, lama_b, baru_b, 1, "gelung bilik")

# 6) Eksport fungsi baharu dalam ARC1 (untuk ujian)
lama_exp = """  huraiRoz:arcHuraiRoz, binaSpl:arcBinaSpl, binaRox:arcBinaRox, janaDariRoz:arcJanaDariRoz,"""
baru_exp = """  huraiRoz:arcHuraiRoz, binaSpl:arcBinaSpl, binaRox:arcBinaRox, janaDariRoz:arcJanaDariRoz, cariPasanganTanpa02:arcCariPasanganTanpa02, cariPasangan:arcCariPasangan,"""
s = ganti(s, lama_exp, baru_exp, 1, "eksport ARC1")

io.open(P, "w", encoding="utf-8").write(s)
print("PATCH v1.2.1 pusingan 2 SIAP — semua penggantian disahkan.")
