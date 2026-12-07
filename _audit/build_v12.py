# -*- coding: utf-8 -*-
"""Bina index.html v1.2 dari v1.1 + pembina v1.0 (dengan pembaikan hurai bilik).
Sumber baca sahaja: ../asc-relief-converter-v1.1/index.html,
../asc-reliev-converter-v1.0/index.html (pembina sahaja).
Penggunaan: python3 build_v12.py   (jalan dari folder _audit ini)
Skrip ini idempoten terhadap index.html v1.1 yang disalin — ia TIDAK
dibaca dari index.html v1.2 yang sudah diubah (elak ganda-sisip).
"""
import re, sys, os

DIR_AUDIT = os.path.dirname(os.path.abspath(__file__))
DIR12 = os.path.dirname(DIR_AUDIT)
DIR11 = os.path.join(os.path.dirname(DIR12), "asc-relief-converter-v1.1")
DIR10 = os.path.join(os.path.dirname(DIR12), "asc-relief-converter-v1.0")

def baca(p):
    with open(p, encoding="utf-8") as f:
        return f.read()

def tulis(p, s):
    with open(p, "w", encoding="utf-8") as f:
        f.write(s)

def ganti(s, lama, baru, wajib=True, kira=1):
    n = s.count(lama)
    if wajib and n != kira:
        raise SystemExit("GANTI GAGAL (jangka %d, jumpa %d): %r" % (kira, n, lama[:90]))
    return s.replace(lama, baru)

html11 = baca(os.path.join(DIR11, "index.html"))
html10 = baca(os.path.join(DIR10, "index.html"))
html = html11

# ---------- 0. Semak asas: URL baris 5 + tiada penjana dalam v1.1 ----------
URL = "https://script.google.com/macros/s/AKfycbzQGUgw2JRBFlp3Ftq05KYbP2fv2tPqsFnioLc3TGKyPTmAT2ZocZhr4TBLixZFcTsb/exec"
assert html.split("\n")[4].startswith('<script>const WEB_APP_URL = "%s";' % URL), "baris 5 v1.1 bukan URL dijangka"
assert "arcBinaSpl" not in html and "arcHuraiRoz" not in html, "v1.1 sudah ada penjana?"

# ---------- 1. Tajuk / kepala / footer ----------
html = ganti(html, "<title>Penukar Relief aSc — Tukar Tarikh Sahaja (v1.1)</title>",
             "<title>Penukar Relief aSc — Hantar .roz Sahaja (v1.2)</title>")
html = ganti(html,
  '<p><b>Tukar Tarikh Sahaja (v1.1)</b> — app ini HANYA menampal tarikh baharu pada fail <b>main.spl yang sudah berfungsi</b>. Tiada satu bait lain pun diubah. Fail asal anda hanya dibaca, tidak pernah ditulis ganti; hasilnya fail BAHARU.</p>',
  '<p><b>Hantar .roz Sahaja (v1.2)</b> — muat naik fail <b>.roz sahaja</b>, app automatik bina <b>main.spl + .rox</b> dan tunjuk <b>bukti bait demi bait</b> sebelum benarkan muat turun. Jalan luar talian. Laluan kedua “Saya Sudah Ada main.spl” masih ada untuk tampal tarikh sahaja pada main.spl yang sudah berfungsi.</p>')
html = ganti(html,
  "Penukar Relief aSc v1.1 — Tukar Tarikh Sahaja &nbsp;•&nbsp; Fail asal hanya dibaca, tidak pernah ditulis ganti &nbsp;•&nbsp; Lihat BACA-SAYA.txt dan FORMAT.md.",
  "Penukar Relief aSc v1.2 — Hantar .roz Sahaja &nbsp;•&nbsp; Fail asal hanya dibaca, tidak pernah ditulis ganti &nbsp;•&nbsp; Lihat BACA-SAYA.txt dan FORMAT.md.")

# ---------- 2. Nav: 3 tab ----------
html = ganti(html, """<nav>
  <button id="tabBtnTerus" class="aktif" type="button">Tukar Tarikh Sahaja</button>
  <button id="tabBtnPortal" type="button">Portal</button>
</nav>""",
"""<nav>
  <button id="tabBtnRoz" class="aktif" type="button">Hantar .roz Sahaja</button>
  <button id="tabBtnTerus" type="button">Saya Sudah Ada main.spl</button>
  <button id="tabBtnPortal" type="button">Portal</button>
</nav>""")

# ---------- 3. Tab baharu tabRoz (sebelum tabTerus); tabTerus jadi tersembunyi ----------
SEKSYEN_ROZ = """  <!-- ============ TAB 1: HANTAR .roz SAHAJA (aliran utama v1.2) ============ -->
  <section id="tabRoz">
    <div class="kad">
      <h2>Hantar .roz Sahaja — luar talian</h2>
      <p>Muat naik fail <b>.roz sahaja</b>. App automatik hurai fail itu, bina <b>main.spl</b> dan <b>.rox</b>, kemudian tunjuk <b>bukti</b> (bait demi bait bagi SK SELAMA, bukti struktur bagi sekolah lain) sebelum benarkan muat turun ZIP.</p>
      <label for="failRozUtama">Fail .roz</label>
      <input type="file" id="failRozUtama" accept=".roz">
      <div id="infoRozUtama" class="sembunyi">
        <p style="margin-top:12px">Sekolah: <b id="infoRozUtamaSekolah">–</b><br>
        Tahun data: <b id="infoRozUtamaTahun">–</b> &nbsp;•&nbsp; Nama pendek: <b id="infoRozUtamaPendek">–</b></p>
        <div class="ringkasan">
          <div class="kotak"><b id="ringGuru">–</b><span>Guru</span></div>
          <div class="kotak"><b id="ringSubjek">–</b><span>Subjek</span></div>
          <div class="kotak"><b id="ringKelas">–</b><span>Kelas</span></div>
          <div class="kotak"><b id="ringBilik">–</b><span>Bilik</span></div>
        </div>
      </div>
      <div id="amaranRoz"></div>
      <div class="grid2">
        <div>
          <label for="tarikhMulaRoz">Tarikh Mula Relief</label>
          <input type="date" id="tarikhMulaRoz">
        </div>
        <div>
          <label for="tarikhAkhirRoz">Tarikh Akhir (auto: Mula + 364 hari)</label>
          <input type="date" id="tarikhAkhirRoz" readonly>
        </div>
      </div>
      <p class="nota">Liputan main.spl ialah 365 hari. Tahun 1993 tidak dibenarkan (tarikh lalai templat kosong). Tarikh Akhir dikira automatik = Mula + 364 hari.</p>
      <button class="butang" id="btnJanaRoz" type="button" disabled>Jana &amp; Muat Turun ZIP</button>
      <div id="buktiRoz"></div>
      <button class="butang" id="btnMuatRoz" type="button" disabled>Muat Turun ZIP (main.spl + .rox)</button>
      <div id="statusRoz"></div>
    </div>
    <div class="kad">
      <h3>Apa yang app ini buat — dan apa yang TIDAK dibuat</h3>
      <p>1. Baca &amp; hurai fail .roz anda (sekolah, tahun, guru, subjek, kelas, bilik) &nbsp;→&nbsp; 2. Bina main.spl dari .roz itu (kepala + prakata + jadual + blok guru + ekor) dengan Tarikh Mula pada offset 20/24/28 &nbsp;→&nbsp; 3. Salin .roz jadi .rox dan tukar 4 aksara tahun pada penanda #1167 sahaja &nbsp;→&nbsp; 4. Semak bukti: bagi SK SELAMA, main.spl yang dijana mesti sama bait dengan fail berfungsi yang disahkan kecuali bait tarikh — jika tidak, <b>DISEKAT</b>, tiada fail diserahkan &nbsp;→&nbsp; 5. Muat turun ZIP (main.spl + .rox).</p>
      <p class="nota">Mod A (set guru sama tepat 18 guru SK SELAMA): ekor penuh fail berfungsi + corak blok guru. Mod B (sekolah lain / set guru berbeza): ekor templat kosong, ID 8 bait rawak untuk nama baharu — <b>belum disahkan dalam aSc</b>. Butiran penuh ada dalam FORMAT.md.</p>
    </div>
  </section>

"""
html = ganti(html, '  <!-- ============ TAB 1: TUKAR TARIKH SAHAJA ============ -->\n  <section id="tabTerus">',
             SEKSYEN_ROZ + '  <!-- ============ TAB 2: SAYA SUDAH ADA main.spl (laluan kedua, kod v1.1) ============ -->\n  <section id="tabTerus" class="sembunyi">')
html = ganti(html, "  <!-- ============ TAB 2: PORTAL ============ -->",
             "  <!-- ============ TAB 3: PORTAL ============ -->")
# Tajuk tabTerus: kekalkan isi v1.1, cuma jelas ini laluan kedua
html = ganti(html, "<h2>Tukar Tarikh Sahaja — luar talian</h2>",
             "<h2>Saya Sudah Ada main.spl — tampal tarikh sahaja</h2>")
html = ganti(html,
  "<p class=\"nota\">App ini <b>TIDAK</b> membina semula main.spl dari .roz (penjana v1.0 sudah dibuang atas arahan Naim: “cukup sekadar tukar tarikh sahaja”). Butiran penuh offset dan bukti kiraan bait ada dalam FORMAT.md.</p>",
  "<p class=\"nota\">Tab ini <b>laluan kedua</b> — ia HANYA menampal tarikh pada main.spl yang sudah berfungsi (kod v1.1 dikekalkan penuh). Pembina penuh main.spl dari .roz ada di tab “Hantar .roz Sahaja”. Butiran penuh offset dan bukti kiraan bait ada dalam FORMAT.md.</p>")

# ---------- 4. Portal: buang kad Templat Sekolah + kemas kini teks ----------
html = ganti(html,
  "<p>Isi kod sekolah dan nama pendek, pilih fail .roz, kemudian hantar. Admin akan tampal tarikh pada main.spl templat sekolah anda.</p>",
  "<p>Isi kod sekolah dan nama pendek, pilih fail .roz, kemudian hantar. Admin akan bina main.spl + .rox terus dari fail .roz anda — tiada templat diperlukan lagi.</p>")
# Buang kad templat (dari pembuka kad hingga penutup sebelum butang Muat Semula)
m = re.search(r'        <div class="kad" style="box-shadow:none">\n          <h3>Templat Sekolah.*?\n        </div>\n', html, re.S)
assert m, "kad Templat Sekolah tidak dijumpai"
html = html[:m.start()] + html[m.end():]
html = ganti(html,
  '<button class="butang" id="btnJanaAdmin" type="button">Tampal Tarikh &amp; Simpan Hasil</button>',
  '<button class="butang" id="btnJanaAdmin" type="button">Jana &amp; Simpan Hasil</button>')

# ---------- 5. Skrip: komen kepala v1.1 -> v1.2 ----------
html = ganti(html,
  '''/* Penukar Relief aSc v1.1 — Tukar Tarikh Sahaja.
   Penjana bina-semula main.spl dari v1.0 DIBUANG sepenuhnya (arahan Naim:
   "Jangan merosakkan apa-apa fail main.spl — cukup sekadar tukar tarikh sahaja").
   Hanya dua fungsi teras: arcTampalTarikhSpl + arcTampalTahunRox. */''',
  '''/* Penukar Relief aSc v1.2 — Hantar .roz Sahaja.
   Gabungan v1.0 + v1.1: pembina main.spl dari .roz (arcHuraiRoz /
   arcBinaSpl / arcBinaRox, v1.0) dimasukkan SEMULA sebagai aliran UTAMA,
   dengan SATU pembaikan: hurai bilik dilonggarkan ("KELAS;" dalam 40
   bait, bukan " - KELAS;" dalam 37 bait) supaya fail Jun dikesan 11 bilik.
   Laluan tampal-tarikh v1.1 (arcTampalTarikhSpl / arcTampalTahunRox)
   dikekalkan penuh sebagai LALUAN KEDUA + sandaran Portal. */''')

# ---------- 6. Sisip pembina v1.0 (sebelum const ARC_SHA_K) ----------
def ekstrak_js10():
    s = html10
    mula = s.index("<script>", s.index("</script>") + 9)
    akhir = s.index("</script>", mula)
    return s[mula + 8:akhir]

js10 = ekstrak_js10()
# ARC_PEMALAR (baris 2 skrip v1.0 — satu baris JSON besar)
mm = re.search(r'const ARC_PEMALAR = (\{.*?\});\n', js10, re.S)
assert mm, "ARC_PEMALAR tidak dijumpai dalam v1.0"
pemalar = "const ARC_PEMALAR = " + mm.group(1) + ";\n"
# Blok fungsi dari arcBolehCetak hingga akhir arcBinaSpl
i0 = js10.index("function arcBolehCetak")
i1 = js10.index("/* ================= ZIP")
blok = js10[i0:i1]
# Buang arcTarikhAkhir/arcTarikhKeInput/arcInputKeTarikh (sudah ada dalam v1.1)
for fn in ("arcTarikhAkhir", "arcTarikhKeInput", "arcInputKeTarikh"):
    a = blok.index("function %s(" % fn)
    # fungsi tamat sebelum fungsi/komen seterusnya "function " atau "/* ==="
    b = blok.index("\nfunction ", a + 1)
    blok = blok[:a] + blok[b + 1:]
assert "function arcTarikhAkhir" not in blok
# PEMBAIKAN v1.2: hurai bilik — "KELAS;" dalam 40 bait selepas j+3
lama_bilik = 'if(arcBaitKeTeks(rozBait, j+3, 37).indexOf(" - KELAS;")<0) continue;'
baru_bilik = 'if(arcBaitKeTeks(rozBait, j+3, 40).indexOf("KELAS;")<0) continue; // v1.2: dilonggarkan — fail Jun guna "3|KELAS KELAS;" tanpa " - "'
assert blok.count(lama_bilik) == 1
blok = blok.replace(lama_bilik, baru_bilik)
# PEMBAIKAN v1.2 (pepijat 2): nama tersimpan guna tahun SASARAN (tahun
# Tarikh Mula), bukan tahun asal .roz — peraturan v4.11 (rujukan Jun).
assert blok.count("tahunData") == 3, "tahunData bukan 3 kemunculan"
blok = blok.replace(
  '  const tahunData = dataRoz.tahun;\n'
  '  const namaRoz = namaPendek+" "+tahunData+".roz";\n'
  '  const namaRox = capMasaSaat+"_"+namaPendek+" "+tahunData+".rox";',
  '  // v1.2 (peraturan v4.11): nama tersimpan MESTI guna tahun SASARAN (tahun\n'
  '  // Tarikh Mula), bukan tahun asal .roz — jika tidak, nama dalaman tidak\n'
  '  // sepadan dengan nama fail .rox sebenar (Jun: .roz 2025, sasaran 2026).\n'
  '  const tahunSasaran = tahunMula;\n'
  '  const namaRoz = namaPendek+" "+tahunSasaran+".roz";\n'
  '  const namaRox = capMasaSaat+"_"+namaPendek+" "+tahunSasaran+".rox";')
assert "tahunData" not in blok
# PEMBAIKAN v1.2 (pepijat 3): ID kelas 'PPKI 6 EXORA' disematkan dari rujukan
# Jun v4.11 (nilai direkodkan, bukan terbitan hash — disahkan parent).
assert pemalar.count('"PPKI 5 EXORA":"21a12a4b40f49f49"') == 1
pemalar = pemalar.replace('"PPKI 5 EXORA":"21a12a4b40f49f49"',
                          '"PPKI 5 EXORA":"21a12a4b40f49f49","PPKI 6 EXORA":"1bbbfde81d2d5390"')
pembina = ("\n/* ================= Pembina v1.0 (dimasukkan semula dalam v1.2) ================= */\n"
           + pemalar + "\n" + blok)
anchor = "const ARC_SHA_K = ["
assert html.count(anchor) == 1
html = html.replace(anchor, pembina + anchor, 1)
# Cap masa seller (untuk bukti Mod A — nama .rox sama seperti fail berfungsi)
html = ganti(html,
  'const ARC_SEKOLAH_SK_SELAMA = "SEKOLAH KEBANGSAAN SELAMA (K)";',
  'const ARC_SEKOLAH_SK_SELAMA = "SEKOLAH KEBANGSAAN SELAMA (K)";\nconst ARC_CAPMASA_SELLER = 1796574773; // cap masa Unix penjanaan seller (7 Dis 2026 00:32 MYT) — hanya untuk bukti Mod A, bukan untuk fail serahan')

# ---------- 7. Fungsi teras v1.2: arcJanaDariRoz + bukti + nama .rox dari spl ----------
TERAS12 = r'''
/* ================= Teras v1.2: jana main.spl + .rox dari .roz sahaja ================= */
/* Span medan nama tersimpan dalam main.spl (bait panjang + teks nama yang
   berakhir dengan akhiran diberi). Dijumpai sekali sahaja — disahkan. */
function arcMedanNamaSpan(bait, akhiran){
  const j=arcCariSemua(bait, arcBaitCorak(akhiran));
  if(j.length!==1) return null;
  const hujung=j[0]+akhiran.length;
  let mula=j[0];
  while(mula>0 && bait[mula-1]>=0x20 && bait[mula-1]<=0x7E && (j[0]-mula)<80) mula--;
  return [mula-1, hujung];
}
function arcBezaBaitSenarai(a, b){
  const d=[];
  if(a.length!==b.length) return {sama:false, sebab:"panjang "+a.length+" vs "+b.length, beza:d};
  for(let i=0;i<a.length;i++) if(a[i]!==b[i]) d.push({offset:i, dari:a[i], ke:b[i]});
  return {sama:d.length===0, beza:d};
}
/* SEKATAN 0 GURU (keputusan aSc 7/12/2026): main.spl Jun v4.11 (18,302 bait,
   dibina tepat) DITOLAK oleh aSc — "Your substitution data were damaged.
   The software will start with empty database." Punca bukan pepijat binaan
   (fail sah dari segi struktur) — aSc mengesahkan rujukan silang dan menolak
   data gantian tanpa guru. MESTI disekat di peringkat aliran, bukan dibina.
   Pembina arcBinaSpl sendiri TIDAK disekat (ujian unit kekal sebagai bukti
   ketepatan pembina — bukan lesen untuk menyerahkan fail itu). */
function arcSemakAdaGuru(dataRoz){
  if(dataRoz && dataRoz.guru && dataRoz.guru.length===0){
    const e=new Error("Fail .roz ini tiada guru. aSc menolak main.spl tanpa guru (\"substitution data were damaged\" — disahkan 7/12/2026). Tetapkan guru dalam aSc dahulu, kemudian eksport .roz baharu dan cuba lagi.");
    e.arcKod="TIADA_GURU";
    throw e;
  }
}
function arcJanaDariRoz(rozBait, tarikhMula, capMasaSaat){
  if(!tarikhMula || typeof tarikhMula.getTime!=="function" || isNaN(tarikhMula.getTime())) throw new Error("Tarikh Mula tidak sah — pilih tarikh dari kalendar.");
  const dataRoz=arcHuraiRoz(rozBait); // lempar ralat jika .roz tidak sah
  arcSemakAdaGuru(dataRoz); // SEKAT 0 guru — jangan bina langsung
  const hasil=arcBinaSpl(dataRoz, tarikhMula, capMasaSaat); // lempar ralat jika tarikh 1993 / luar 2000-2100
  const hasilRox=arcTampalTahunRox(rozBait, tarikhMula.getFullYear()); // ketat v1.1: tepat 1 penanda #1167, jika tidak salin tanpa ubah + amaran
  const bukti={mod:hasil.mod, dataRoz:dataRoz, saizSpl:hasil.spl.length, namaRox:hasil.namaRox, namaRoz:hasil.namaRoz, shaSpl:arcSha256Hex(hasil.spl), amaran0Guru:hasil.amaran0Guru, amaranRox:hasilRox.amaran||""};
  if(hasil.mod==="A"){
    // Bukti Mod A: bina SEMULA dengan cap masa seller supaya nama .rox sama
    // seperti fail berfungsi — perbandingan yang dijana MESTI berbeza HANYA
    // pada bait tarikh @20..31. Fail serahan sebenar guna cap masa semasa;
    // bezanya dengan bukti hanya pada aksara cap masa dalam nama .rox.
    const templat=arcB64KeBait(ARC_TEMPLAT_SK_SELAMA_B64);
    if(arcSha256Hex(templat)!==ARC_TEMPLAT_SK_SELAMA_SHA) throw new Error("Semakan gagal: templat SK SELAMA terbenam tidak sepadan dengan fail yang disahkan (SHA bukan d0ecc4ad…). Jangan teruskan.");
    const splBuktiHasil=arcBinaSpl(dataRoz, tarikhMula, ARC_CAPMASA_SELLER);
    const splBukti=splBuktiHasil.spl;
    const bb=arcBezaBaitSenarai(templat, splBukti); // arah: templat (lama) -> dijana (baharu), supaya bukti dibaca "lama -> baharu"
    // Beza yang dibenarkan: bait tarikh (20..31) + medan nama tersimpan
    // (.rox/.roz — tahun sasaran boleh berbeza dari 2026, cth tampal 2027).
    const spanNama=[arcMedanNamaSpan(splBukti,".rox"), arcMedanNamaSpan(templat,".rox"), arcMedanNamaSpan(splBukti,".roz"), arcMedanNamaSpan(templat,".roz")];
    const dalamNama=(off)=>spanNama.some((s)=>s && off>=s[0] && off<s[1]);
    const bezaLuar=bb.beza.filter((x)=>(x.offset<20 || x.offset>31) && !dalamNama(x.offset));
    if(bezaLuar.length){
      throw new Error("DISEKAT: main.spl yang dijana berbeza dari fail berfungsi SK SELAMA di luar bait tarikh dan medan nama (offset "+bezaLuar.map((x)=>x.offset).slice(0,8).join(", ")+(bezaLuar.length>8?"…":"")+"). Tiada fail diserahkan — laporkan pepijat ini.");
    }
    bukti.bezaTemplat=bb.beza; bukti.bezaTarikh=bb.beza.filter((x)=>x.offset>=20 && x.offset<=31); bukti.bezaNamaMedan=bb.beza.filter((x)=>dalamNama(x.offset)); bukti.tahunSasaran=tarikhMula.getFullYear(); bukti.shaTemplat=ARC_TEMPLAT_SK_SELAMA_SHA; bukti.saizTemplat=templat.length;
    // Beza serahan vs bukti: hanya aksara cap masa dalam nama .rox (kawasan nama TEST)
    const bs=arcBezaBaitSenarai(hasil.spl, splBukti);
    const idxNama=arcCariSemua(hasil.spl, arcBaitCorak(hasil.namaRox));
    const idxNamaBukti=arcCariSemua(splBukti, arcBaitCorak(splBuktiHasil.namaRox));
    const mulaNama=(idxNama.length && idxNamaBukti.length) ? Math.min(idxNama[0], idxNamaBukti[0])-1 : -1;
    const akhirNama=mulaNama>=0 ? mulaNama+1+hasil.namaRox.length : -1;
    if(!bs.sama && bs.beza.some((x)=>x.offset<mulaNama || x.offset>=akhirNama)){
      throw new Error("DISEKAT: fail serahan berbeza dari bukti di luar kawasan nama .rox. Tiada fail diserahkan.");
    }
    bukti.bezaNama=bs.beza;
  } else {
    // Bukti Mod B (struktur sahaja — belum disahkan dalam aSc)
    const dv=new DataView(hasil.spl.buffer, hasil.spl.byteOffset, hasil.spl.byteLength);
    const h0=dv.getInt32(0,true), h1=dv.getInt32(4,true);
    if(h0!==149 || h1!==365) throw new Error("Semakan gagal: kepala main.spl yang dijana bukan 149/365 ("+h0+"/"+h1+").");
    const t=arcBacaTarikhSpl(hasil.spl);
    if(t.hari!==tarikhMula.getDate() || t.bulan!==tarikhMula.getMonth()+1 || t.tahun!==tarikhMula.getFullYear()) throw new Error("Semakan gagal: tarikh dalam main.spl yang dijana tidak sepadan dengan Tarikh Mula.");
    const ekorKosong=arcB64KeBait(ARC_PEMALAR.ekorKosongB64);
    const offEkor=hasil.spl.length-ekorKosong.length;
    const ekorPertama=dv.getInt32(offEkor,true);
    if(ekorPertama!==0) throw new Error("Semakan gagal: int32 pertama ekor Mod B bukan 0 ("+ekorPertama+").");
    bukti.header={h0:h0, h1:h1}; bukti.tarikhSpl=t; bukti.offEkor=offEkor; bukti.ekorPertama=ekorPertama;
  }
  return {spl:hasil.spl, rox:hasilRox.rox, hasilRox:hasilRox, namaRox:hasil.namaRox, namaRoz:hasil.namaRoz, mod:hasil.mod, dataRoz:dataRoz, bukti:bukti};
}
function arcBuktiJanaHtml(hasil){
  const b=hasil.bukti;
  const d=hasil.dataRoz;
  const barisBeza=b.bezaTemplat ? (b.bezaTemplat.map((x)=>"offset "+x.offset+": "+x.dari+" → "+x.ke).join("<br>") || "— (0 bait: tarikh sama dengan fail berfungsi 1/12/2026)") : "";
  const kiraan="<b>"+d.guru.length+"</b> guru • <b>"+d.subjek.length+"</b> subjek • <b>"+d.kelas.length+"</b> kelas • <b>"+d.bilik.length+"</b> bilik";
  let isi="";
  if(hasil.mod==="A"){
    isi="<tr><td>Mod</td><td><span class=\"mod a\">Mod A — SK SELAMA (disahkan)</span> — set guru sama tepat 18 guru rujukan; ekor penuh fail berfungsi digunakan.</td></tr>"
      +"<tr><td>Bukti bait demi bait</td><td class=\"mono\">"+barisBeza+"<br>Jumlah: <b>"+b.bezaTemplat.length+" bait</b> berbeza dari fail berfungsi (1/12/2026): "+b.bezaTarikh.length+" dalam offset 20..31 (bait tarikh)"+(b.bezaNamaMedan.length ? ", "+b.bezaNamaMedan.length+" dalam medan nama tersimpan (.rox/.roz — tahun sasaran "+b.tahunSasaran+" berbeza dari 2026)" : "")+" ✓</td></tr>"
      +"<tr><td>SHA-256 fail berfungsi</td><td class=\"mono\">"+b.shaTemplat+"</td></tr>"
      +"<tr><td>Saiz main.spl</td><td>"+b.saizSpl+" bait (fail berfungsi: "+b.saizTemplat+" bait) — <b>"+(b.saizSpl===b.saizTemplat?"SAMA ✓":"BERBEZA ✗")+"</b></td></tr>"
      +"<tr><td>Nama .rox dalam fail</td><td class=\"mono\">"+b.namaRox+"</td></tr>"
      +(b.bezaNama.length ? "<tr><td>Beza cap masa</td><td>"+b.bezaNama.length+" bait berbeza dari bukti — hanya aksara cap masa Unix dalam nama .rox (fail serahan guna cap masa semasa, bukti guna cap masa seller 1796574773).</td></tr>" : "");
  } else {
    isi="<tr><td>Mod</td><td><span class=\"mod b\">Mod B — sekolah lain (belum disahkan dalam aSc)</span> — ekor templat kosong; ID 8 bait rawak untuk nama baharu.</td></tr>"
      +"<tr><td>Kepala fail</td><td>"+b.header.h0+" / "+b.header.h1+" — disahkan ✓</td></tr>"
      +"<tr><td>Tarikh dalam main.spl</td><td>"+arcFormatTarikh(b.tarikhSpl)+" — sepadan dengan Tarikh Mula dipilih ✓</td></tr>"
      +"<tr><td>Saiz main.spl</td><td>"+b.saizSpl+" bait</td></tr>"
      +"<tr><td>Ekor</td><td>offset "+b.offEkor+", int32 pertama = "+b.ekorPertama+" (ekor templat kosong) ✓</td></tr>"
      +"<tr><td>Nama .rox dalam fail</td><td class=\"mono\">"+b.namaRox+"</td></tr>";
  }
  return "<div class=\"berjaya bukti\"><b>BUKTI — semakan lulus, fail selamat dimuat turun:</b>"
    +"<table style=\"margin-top:8px\">"
    +"<tr><td>Sekolah</td><td><b>"+d.sekolah+"</b> ("+d.tahun+") — "+kiraan+"</td></tr>"
    +isi
    +"<tr><td>Fail .rox</td><td>"+b.namaRox+" — label tahun "+(hasil.hasilRox.offset>=0 ? ("offset "+hasil.hasilRox.offset+": "+hasil.hasilRox.tahunLama+" → "+hasil.hasilRox.tahunBaru+(hasil.hasilRox.berubah ? " (4 aksara ditukar)" : " (tidak berubah — tahun sama)")) : "tiada label tahun")+"</td></tr>"
    +(b.amaranRox ? "<tr><td>Amaran .rox</td><td>"+b.amaranRox+"</td></tr>" : "")
    +(b.amaran0Guru ? "<tr><td>Amaran</td><td><b>0 guru dalam fail .roz — aSc mungkin tidak terima fail ini.</b> Fail tetap dibina atas permintaan anda; uji dalam aSc dahulu.</td></tr>" : "")
    +"<tr><td>SHA-256 main.spl dijana</td><td class=\"mono\">"+b.shaSpl+"</td></tr>"
    +"</table></div>"
    +(hasil.mod==="B" ? "<div class=\"amaran\"><b>Mod B — belum disahkan dalam aSc.</b> main.spl ini dibina oleh laluan kod yang sama seperti SK SELAMA dan disahkan dari segi struktur (kepala, tarikh, kiraan, ekor), tetapi fail .roz sekolah lain belum pernah diuji dalam aSc. Uji dalam aSc Substitution dahulu sebelum guna untuk relief sebenar.</div>" : "");
}
/* Nama .rox tersimpan — dibaca dari dalam main.spl (rekod TEST), supaya nama
   dalam ZIP sepadan dengan nama yang ditulis dalam main.spl itu sendiri. */
function arcNamaRoxDariSpl(splBait){
  const cari=arcCariSemua(splBait, arcBaitCorak(".rox"));
  for(const j of cari){
    let mula=j;
    while(mula>0 && splBait[mula-1]>=0x20 && splBait[mula-1]<=0x7E && (j-mula)<80) mula--;
    const teks=arcBaitKeTeks(splBait, mula, j+4-mula);
    if(/^\d{10}_.+\.rox$/.test(teks)) return teks;
  }
  return null;
}
'''
anchor2 = "/* ================= UI: Tab 1 — Tukar Tarikh Sahaja ================= */"
assert html.count(anchor2) == 1
html = html.replace(anchor2, TERAS12 + anchor2, 1)
html = ganti(html, "/* ================= UI: Tab 1 — Tukar Tarikh Sahaja ================= */",
             "/* ================= UI: Tab 1 — Hantar .roz Sahaja (v1.2) ================= */\nlet arcRozUtama=null, arcDataRozUtama=null, arcHasilRoz=null;\nfunction arcPasangTabRoz(){\n"
             "  const failRoz=document.getElementById(\"failRozUtama\");\n"
             "  const tarikhMula=document.getElementById(\"tarikhMulaRoz\");\n"
             "  const tarikhAkhir=document.getElementById(\"tarikhAkhirRoz\");\n"
             "  const btnJana=document.getElementById(\"btnJanaRoz\");\n"
             "  const btnMuat=document.getElementById(\"btnMuatRoz\");\n"
             "  const info=document.getElementById(\"infoRozUtama\");\n"
             "  const amaran=document.getElementById(\"amaranRoz\");\n"
             "  const bukti=document.getElementById(\"buktiRoz\");\n"
             "  const status=document.getElementById(\"statusRoz\");\n"
             "  tarikhMula.value=arcTarikhKeInput(new Date());\n"
             "  arcKemasTarikhAkhir(tarikhMula, tarikhAkhir);\n"
             "  tarikhMula.addEventListener(\"change\", ()=>arcKemasTarikhAkhir(tarikhMula, tarikhAkhir));\n"
             "  failRoz.addEventListener(\"change\", async ()=>{\n"
             "    const f=failRoz.files && failRoz.files[0];\n"
             "    bukti.innerHTML=\"\"; status.innerHTML=\"\"; arcHasilRoz=null; btnMuat.disabled=true;\n"
             "    if(!f){ arcRozUtama=null; arcDataRozUtama=null; info.classList.add(\"sembunyi\"); btnJana.disabled=true; return; }\n"
             "    try{\n"
             "      const b=await arcBacaFailSebagaiBait(f);\n"
             "      const data=arcHuraiRoz(b);\n"
             "      arcRozUtama=b; arcDataRozUtama=data;\n"
             "      document.getElementById(\"infoRozUtamaSekolah\").textContent=data.sekolah;\n"
             "      document.getElementById(\"infoRozUtamaTahun\").textContent=data.tahun;\n"
             "      document.getElementById(\"infoRozUtamaPendek\").textContent=data.namaPendek||\"—\";\n"
             "      document.getElementById(\"ringGuru\").textContent=data.guru.length;\n"
             "      document.getElementById(\"ringSubjek\").textContent=data.subjek.length;\n"
             "      document.getElementById(\"ringKelas\").textContent=data.kelas.length;\n"
             "      document.getElementById(\"ringBilik\").textContent=data.bilik.length;\n"
             "      info.classList.remove(\"sembunyi\");\n"
             "      if(data.guru.length===0){\n"
             "        // SEKAT SEPENUHNYA (keputusan aSc 7/12/2026) - ringkasan masih\n"
             "        // dipaparkan di atas supaya pengguna faham ia bukan ralat baca fail.\n"
             "        try{ arcSemakAdaGuru(data); }catch(e){ arcTunjukStatus(amaran, \"ralat\", e.message); }\n"
             "        btnJana.disabled=true;\n"
             "      }\n"
             "      else if(!data.namaPendek){ arcTunjukStatus(amaran, \"amaran\", \"Nama pendek sekolah tidak dapat dibaca dari fail .roz — nama fail akan guna “SEKOLAH”. Semak fail .roz anda.\"); btnJana.disabled=false; }\n"
             "      else { amaran.innerHTML=\"\"; btnJana.disabled=false; }\n"
             "    }catch(e){ arcRozUtama=null; arcDataRozUtama=null; info.classList.add(\"sembunyi\"); btnJana.disabled=true; arcTunjukStatus(amaran, \"ralat\", e.message); }\n"
             "  });\n"
             "  btnJana.addEventListener(\"click\", ()=>{\n"
             "    bukti.innerHTML=\"\"; status.innerHTML=\"\"; arcHasilRoz=null; btnMuat.disabled=true;\n"
             "    try{\n"
             "      if(!arcRozUtama) throw new Error(\"Muat naik fail .roz dahulu.\");\n"
             "      const t=arcInputKeTarikhKetat(tarikhMula.value);\n"
             "      if(!t) throw new Error(\"Tarikh Mula tidak sah — pilih tarikh yang betul dari kalendar (cth 29/2 hanya pada tahun lompat).\");\n"
             "      const hasil=arcJanaDariRoz(arcRozUtama, t);\n"
             "      arcHasilRoz=hasil;\n"
             "      bukti.innerHTML=arcBuktiJanaHtml(hasil);\n"
             "      btnMuat.disabled=false;\n"
             "    }catch(e){ arcTunjukStatus(bukti, \"ralat\", \"<b>DIBATALKAN / DISEKAT:</b> \"+e.message+\" Tiada fail diserahkan.\"); }\n"
             "  });\n"
             "  btnMuat.addEventListener(\"click\", ()=>{\n"
             "    try{\n"
             "      if(!arcHasilRoz) throw new Error(\"Jana dahulu dan semak bukti.\");\n"
             "      const zip=arcBinaZip([{nama:\"main.spl\", data:arcHasilRoz.spl}, {nama:arcHasilRoz.namaRox, data:arcHasilRoz.rox}]);\n"
             "      const namaZip=\"Relief-\"+(arcHasilRoz.dataRoz.namaPendek||\"SEKOLAH\")+\"-\"+arcTarikhKeInput(new Date())+\".zip\";\n"
             "      arcMuatTurun(namaZip, zip, \"application/zip\");\n"
             "      arcTunjukStatus(status, \"berjaya\", \"ZIP dimuat turun: main.spl + \"+arcHasilRoz.namaRox+\" (Mod \"+arcHasilRoz.mod+\").\");\n"
             "    }catch(e){ arcTunjukStatus(status, \"ralat\", e.message); }\n"
             "  });\n"
             "}\n\n"
             "/* ================= UI: Tab 2 — Saya Sudah Ada main.spl (kod v1.1) ================= */")

# ---------- 8. Portal: buang wiring templat; Jana guna pembina; sandaran tampal-tarikh ----------
# 8a. Buang blok btnSimpanTemplat
m = re.search(r'  document\.getElementById\("btnSimpanTemplat"\)\.addEventListener\("click", async \(\)=>\{.*?\n  \}\);\n', html, re.S)
assert m, "blok btnSimpanTemplat tidak dijumpai"
html = html[:m.start()] + html[m.end():]
# 8b. arcBukaJanaAdmin: ganti logik templat dengan hurai .roz permohonan
lama_buka = html[html.index("async function arcBukaJanaAdmin(r){"):html.index("async function arcMuatSenaraiAdmin()")]
baru_buka = '''async function arcBukaJanaAdmin(r){
  arcDipilih=r;
  document.getElementById("janaBox").classList.remove("sembunyi");
  document.getElementById("janaInfo").textContent=r.kod+" — "+r.namaPendek+" • "+r.namaFail+" • ID "+r.id;
  const infoEl=document.getElementById("janaTemplatInfo");
  arcRozDipilih=null; arcDataRozDipilih=null;
  infoEl.textContent="Mengambil fail .roz permohonan…";
  try{
    const ambil=await arcPanggilBackend("getRoz", {pin:arcPinSemasa(), id:r.id});
    if(!ambil.ok) throw new Error(ambil.ralat||"Gagal ambil fail .roz permohonan.");
    const roz=arcB64KeBait(ambil.rozB64);
    const data=arcHuraiRoz(roz);
    arcRozDipilih=roz; arcDataRozDipilih=data;
    document.getElementById("btnJanaAdmin").disabled=false;
    try{ arcSemakAdaGuru(data); }catch(e){
      // SEKAT SEPENUHNYA (keputusan aSc 7/12/2026) — permohonan 0 guru
      // tidak boleh di-Jana, walaupun ia permohonan lama.
      infoEl.textContent="Fail .roz permohonan ini tiada guru ("+data.guru.length+" guru, "+data.subjek.length+" subjek, "+data.kelas.length+" kelas, "+data.bilik.length+" bilik) — "+data.sekolah+" ("+data.tahun+"). "+e.message;
      document.getElementById("btnJanaAdmin").disabled=true;
      const tm0=document.getElementById("tarikhMulaAdmin");
      if(!tm0.value) tm0.value=arcTarikhKeInput(new Date());
      arcKemasTarikhAkhir(tm0, document.getElementById("tarikhAkhirAdmin"));
      return;
    }
    const rujukan=Object.keys(ARC_PEMALAR.id.guru);
    const setData=new Set(data.guru.map((g)=>g.nama));
    const modA=setData.size===rujukan.length && rujukan.every((n)=>setData.has(n));
    infoEl.textContent="Fail .roz sudah dihurai: "+data.sekolah+" ("+data.tahun+") — "+data.guru.length+" guru, "+data.subjek.length+" subjek, "+data.kelas.length+" kelas, "+data.bilik.length+" bilik. Mod jangkaan: "+(modA?"A (SK SELAMA, disahkan)":"B (belum disahkan dalam aSc)")+". Jana akan bina main.spl + .rox dari .roz ini.";
  }catch(e){
    infoEl.textContent="Gagal hurai fail .roz permohonan: "+e.message;
  }
  const tm=document.getElementById("tarikhMulaAdmin");
  if(!tm.value) tm.value=arcTarikhKeInput(new Date());
  arcKemasTarikhAkhir(tm, document.getElementById("tarikhAkhirAdmin"));
}
'''
html = html.replace(lama_buka, baru_buka)
# 8c. Deklarasi arcRozDipilih di samping arcDipilih
html = ganti(html, "let arcDipilih=null;", "let arcDipilih=null;\nlet arcRozDipilih=null; // .roz permohonan yang dipilih admin (untuk Jana pembina)\nlet arcDataRozDipilih=null; // data hurai .roz permohonan yang dipilih admin")
# 8d. btnJanaAdmin: ganti keseluruhan handler
m = re.search(r'  document\.getElementById\("btnJanaAdmin"\)\.addEventListener\("click", async \(\)=>\{.*?\n  \}\);\n', html, re.S)
assert m, "handler btnJanaAdmin tidak dijumpai"
baru_jana = '''  document.getElementById("btnJanaAdmin").addEventListener("click", async ()=>{
    const el=document.getElementById("statusJanaAdmin");
    if(!arcDipilih){ arcTunjukStatus(el, "ralat", "Pilih satu permohonan dahulu."); return; }
    try{
      const t=arcInputKeTarikhKetat(tarikhMulaAdmin.value);
      if(!t) throw new Error("Tarikh Mula tidak sah.");
      let roz=arcRozDipilih;
      if(!roz){
        const ambil=await arcPanggilBackend("getRoz", {pin:arcPinSemasa(), id:arcDipilih.id});
        if(!ambil.ok) throw new Error(ambil.ralat||"Gagal ambil fail .roz permohonan.");
        roz=arcB64KeBait(ambil.rozB64);
      }
      // Pertahanan mendalam: semak semula 0 guru sebelum bina (permohonan lama).
      arcSemakAdaGuru(arcDataRozDipilih || arcHuraiRoz(roz));
      let spl, rox, namaRox, namaRoz, notaSandaran="";
      try{
        const hasil=arcJanaDariRoz(roz, t);
        spl=hasil.spl; rox=hasil.rox; namaRox=hasil.namaRox; namaRoz=hasil.namaRoz;
        notaSandaran=" (Mod "+hasil.mod+(hasil.mod==="B" ? " — belum disahkan dalam aSc" : "")+")";
      }catch(eBina){
        if(eBina && eBina.arcKod==="TIADA_GURU") throw eBina; // SEKATAN 0 GURU MUTLAK — jangan cuba sandaran tampal-tarikh
        // SANDARAN: pembina gagal untuk .roz ini — cuba tampal-tarikh pada
        // templat sekolah lama (jika admin pernah simpan dalam v1.1).
        const tmplB64=await arcTemplatBaca(arcDipilih.kod);
        if(!tmplB64) throw new Error("Pembina gagal: "+eBina.message+" — dan tiada templat lama untuk "+arcDipilih.kod+" sebagai sandaran.");
        const tmpl=arcB64KeBait(tmplB64);
        const hasil=arcTampalTarikhSpl(tmpl, t);
        const infoRoz=arcBacaInfoRoz(roz);
        const hasilRox=arcTampalTahunRox(roz, t.getFullYear());
        spl=hasil.spl; rox=hasilRox.rox; namaRox=arcNamaFailRox(infoRoz.namaPendek, t.getFullYear()); namaRoz=arcNamaFailRoz(infoRoz.namaPendek, t.getFullYear());
        notaSandaran=" — AMARAN SANDARAN: pembina gagal ("+eBina.message+"); fail dijana melalui tampal-tarikh pada templat lama sekolah ini.";
      }
      const akhir=arcTarikhAkhir(t);
      const up=await arcPanggilBackend("uploadHasil", {pin:arcPinSemasa(), id:arcDipilih.id, tarikhMula:arcTarikhKeInput(t), tarikhAkhir:arcTarikhKeInput(akhir), splB64:arcBaitKeB64(spl), roxB64:arcBaitKeB64(rox), namaRox:namaRox, namaRoz:namaRoz});
      if(!up.ok) throw new Error(up.ralat||"Gagal simpan hasil.");
      arcTunjukStatus(el, "berjaya", "Siap — main.spl + .rox dibina dari .roz ("+arcFormatTarikh({hari:t.getDate(), bulan:t.getMonth()+1, tahun:t.getFullYear()})+", tamat "+arcFormatTarikh({hari:akhir.getDate(), bulan:akhir.getMonth()+1, tahun:akhir.getFullYear()})+"). Guru boleh muat turun ZIP sekarang."+notaSandaran);
      arcMuatSenaraiAdmin();
    }catch(e){ arcTunjukStatus(el, "ralat", "<b>DIBATALKAN:</b> "+e.message); }
  });
'''
html = html[:m.start()] + baru_jana + html[m.end():]
# 8e. Mesej hantar guru
html = ganti(html,
  'arcTunjukStatus(el, "berjaya", "Permohonan dihantar (ID "+j.id+"). Admin akan tampal tarikh pada main.spl templat sekolah anda.");',
  'arcTunjukStatus(el, "berjaya", "Permohonan dihantar (ID "+j.id+"). Admin akan bina main.spl + .rox dari fail .roz anda.");')
# 8f. Muat turun ZIP guru: nama .rox dari dalam main.spl (sepadan dengan nama tersimpan)
lama_muat = '''        const spl=arcB64KeBait(j.splB64), rox=arcB64KeBait(j.roxB64);
        const thn=j.tarikhMula ? String(j.tarikhMula).slice(0,4) : "2026";
        const namaRox=arcNamaFailRox(j.namaPendek||r.namaPendek, thn);'''
baru_muat = '''        const spl=arcB64KeBait(j.splB64), rox=arcB64KeBait(j.roxB64);
        const thn=j.tarikhMula ? String(j.tarikhMula).slice(0,4) : "2026";
        const namaRox=arcNamaRoxDariSpl(spl) || arcNamaFailRox(j.namaPendek||r.namaPendek, thn);'''
assert html.count(lama_muat) == 1
html = html.replace(lama_muat, baru_muat)

# ---------- 8g. Portal: tolak penyerahan 0 guru (guru hantar) ----------
html = ganti(html,
  '    try{ arcBacaInfoRoz(rozPortal); }catch(e){ arcTunjukStatus(el, "ralat", e.message); return; }',
  '    try{ const dataPortal=arcHuraiRoz(rozPortal); arcSemakAdaGuru(dataPortal); }catch(e){ arcTunjukStatus(el, "ralat", e.message); return; }')

# ---------- 9. arcTukarTab 3 tab + wiring bawah ----------
lama_tukar = html[html.index("function arcTukarTab(kePortal){"):html.index("arcPasangTabTerus();")]
baru_tukar = '''function arcTukarTab(nama){
  const peta={roz:"tabRoz", terus:"tabTerus", portal:"tabPortal"};
  for(const k of Object.keys(peta)){
    document.getElementById(peta[k]).classList.toggle("sembunyi", k!==nama);
    document.getElementById("tabBtn"+k[0].toUpperCase()+k.slice(1)).classList.toggle("aktif", k===nama);
  }
}
document.getElementById("tabBtnRoz").addEventListener("click", ()=>arcTukarTab("roz"));
document.getElementById("tabBtnTerus").addEventListener("click", ()=>arcTukarTab("terus"));
document.getElementById("tabBtnPortal").addEventListener("click", ()=>arcTukarTab("portal"));
'''
html = html.replace(lama_tukar, baru_tukar)
html = ganti(html, "arcPasangTabTerus();\narcPasangTabPortal();",
             "arcPasangTabRoz();\narcPasangTabTerus();\narcPasangTabPortal();")

# ---------- 10. Komen templat: kekal sebagai sandaran sahaja ----------
html = ganti(html,
  "/* ================= Templat Sekolah (IndexedDB, sandaran localStorage) ================= */",
  "/* ================= Templat Sekolah (IndexedDB, sandaran localStorage) ================= */\n/* v1.2: UI Templat Sekolah DIBUANG — Portal tidak lagi perlukan templat.\n   Fungsi ini DIKEKALKAN sebagai SANDARAN sahaja: jika pembina gagal untuk\n   sesuatu .roz, admin Jana cuba tampal-tarikh pada templat lama (jika ada\n   dari v1.1). Tiada kod lain memanggilnya dalam aliran biasa. */")

# ---------- 11. Eksport window.ARC1: tambah fungsi v1.2 ----------
html = ganti(html, """window.ARC1={
  tampalTarikhSpl:arcTampalTarikhSpl, tampalTahunRox:arcTampalTahunRox,
  bacaTarikhSpl:arcBacaTarikhSpl, sahkanSpl:arcSahkanSpl, bacaInfoRoz:arcBacaInfoRoz,""",
"""window.ARC1={
  huraiRoz:arcHuraiRoz, binaSpl:arcBinaSpl, binaRox:arcBinaRox, janaDariRoz:arcJanaDariRoz,
  sahkanTarikhSpl:arcSahkanTarikhSpl, namaRoxDariSpl:arcNamaRoxDariSpl, semakAdaGuru:arcSemakAdaGuru,
  capMasaSeller:ARC_CAPMASA_SELLER,
  tampalTarikhSpl:arcTampalTarikhSpl, tampalTahunRox:arcTampalTahunRox,
  bacaTarikhSpl:arcBacaTarikhSpl, sahkanSpl:arcSahkanSpl, bacaInfoRoz:arcBacaInfoRoz,""")

# ---------- 12. Semakan grid v1.2 (sasaran Mod A kini fail asal seller ff42) ----------
# Prototaip Python v3 (_audit/prototip_python.py) membuktikan bait demi bait:
# binaan SK SELAMA 1/12/2026 SAMA BAIK dengan main-ff42f50e.spl (SHA ff42f50e…);
# beza vs fail berfungsi d0ec tepat 2,851 bait (@8 + 2,850 grid). Grid 6 datang
# dari rekod KELAS .roz (17 kelompok 10x128 bait, pertama @257798) — BUKAN
# rekod guru (hipotesis lama itu SALAH). int32[2] Mod A = 34 (d0ec: 6).
import base64 as _b64_grid, hashlib as _hl_grid
_FF42_PATH = "/home/hatch/workspace/user/files/main-ff42f50e.spl"
_ff42_bait = open(_FF42_PATH, "rb").read()
assert len(_ff42_bait) == 44304, "ff42 bukan 44304 bait"
FF42_SHA = _hl_grid.sha256(_ff42_bait).hexdigest()
assert FF42_SHA == "ff42f50e40ef611e0c1bfdc50777a62824c4737854c2c01f7cf608abf558402e", "SHA ff42 tidak sepadan: " + FF42_SHA
FF42_B64 = _b64_grid.b64encode(_ff42_bait).decode("ascii")
assert len(FF42_B64) == 59072, "panjang base64 ff42 bukan 59072"

# 12a. Benam fail asal seller ff42 (sasaran bukti Mod A) selepas templat d0ec.
# d0ec DIKEKALKAN — ia masih templat laluan kedua tampal-tarikh.
html = ganti(html,
  'const ARC_TEMPLAT_SK_SELAMA_SHA = "d0ecc4ad1f0a7d6fd13719eabe7f0bdfc601e87f157f3a1beba8a2a1a262e33f";',
  'const ARC_TEMPLAT_SK_SELAMA_SHA = "d0ecc4ad1f0a7d6fd13719eabe7f0bdfc601e87f157f3a1beba8a2a1a262e33f";\n'
  '/* Fail asal seller main-ff42f50e.spl (44,304 bait) — SASARAN bukti Mod A\n'
  '   (semakan grid v1.2). d0ec di atas DIKEKALKAN untuk laluan kedua\n'
  '   tampal-tarikh sahaja (templat SK SELAMA yang sudah disahkan). */\n'
  'const ARC_SPL_ASAL_B64 = "' + FF42_B64 + '";\n'
  'const ARC_SPL_ASAL_SHA = "' + FF42_SHA + '";')

# 12b. Pemalar grid: senarai TIADA_ENAM + int32[2] Mod A.
html = ganti(html,
  'const ARC_CAPMASA_SELLER = 1796574773; // cap masa Unix penjanaan seller (7 Dis 2026 00:32 MYT) — hanya untuk bukti Mod A, bukan untuk fail serahan',
  'const ARC_CAPMASA_SELLER = 1796574773; // cap masa Unix penjanaan seller (7 Dis 2026 00:32 MYT) — hanya untuk bukti Mod A, bukan untuk fail serahan\n'
  '/* Grid guru (sel 6) — semakan v1.2 (sasaran Mod A kini ff42).\n'
  '   Satu kumpulan = 32 int32: [6] + [0]x13 + [6]x18; grid penuh = 10\n'
  '   kumpulan = 320 slot (slot 320 = 0, tidak ditulis). 15/18 guru ada\n'
  '   tepat 190 sel 6; 3 guru di bawah ada 0 sel 6 (peraturan pembeza\n'
  '   TIDAK ditemui selepas perbandingan bit demi bit rekod guru,\n'
  '   kiraan kemunculan nama seragam dan semakan korelasi pelajaran —\n'
  '   senarai nama dipelajari dari ff42; SOALAN TERBUKA, lihat FORMAT.md §13). */\n'
  'const ARC_TIADA_ENAM = ["ZULKIFLI BIN WAN SEMAN", "ZAMRI BIN ABDOL RAHMAN", "NORLIZA BT DOLLAH"];\n'
  'const ARC_INT32_2_MOD_A = 34; // int32[2] kepala main.spl untuk Mod A — nilai seller asal ff42 (d0ec: 6; templat kosong: 289; maksud belum diketahui — FORMAT.md §13)')

# 12c. Fungsi grid (sebelum arcBinaSpl).
GRID_JS = r'''
/* ================= Grid guru (sel 6) — semakan v1.2 ================= */
/* Satu kumpulan grid = 32 int32: [6] + [0]x13 + [6]x18 (128 bait).
   Grid penuh = 10 kumpulan = 320 slot int32 = 1,280 bait (slot 320 = 0).
   SUMBER: rekod KELAS .roz — 17 kelompok, setiap satu 10 blok 128-bait
   corak-6 tulen (1,280 bait), kelompok pertama @257798 untuk SK SELAMA,
   seragam untuk semua 17 kelas. BUKAN dalam rekod guru (rekod guru
   ~270/1,540 bait; carian grid di sana = 0 padanan) — hipotesis lama
   "grid dalam rekod guru" adalah SALAH. Hipotesis bitfield 40 bait
   ('01 03 FF FF') MATI — tiada dalam .roz. */
function arcGridKumpulanBait(){
  const b=new Uint8Array(128);
  for(let k=0;k<32;k++){
    const v=(k===0||k>=14)?6:0;
    b[4*k]=v; // b[4k+1..3] kekal 0 (int32 little-endian)
  }
  return b;
}
function arcCariGridRoz(rozBait){
  if(!(rozBait instanceof Uint8Array)) rozBait=new Uint8Array(rozBait);
  const kump=arcGridKumpulanBait();
  const jumpa=arcCariSemua(rozBait, kump);
  const larian=[];
  let mula=null, n=0, akhir=-1;
  for(const i of jumpa){
    if(mula===null || i!==akhir+128){
      if(mula!==null && n>=10) larian.push({offset:mula, kumpulan:n});
      mula=i; n=1;
    } else n++;
    akhir=i;
  }
  if(mula!==null && n>=10) larian.push({offset:mula, kumpulan:n});
  return {dijumpai:larian.length>0, offsetPertama:larian.length?larian[0].offset:-1, bilanganKelompok:larian.length, larian:larian};
}
/* Grid 6 penuh (1,280 bait) untuk satu blok guru: baca dari .roz jika
   dijumpai (grid .roz SK SELAMA sama dengan corak tetap), jika tidak
   guna corak tetap yang dipelajari dari ff42 sebagai sandaran. */
function arcGridEnamBait(rozBait){
  if(rozBait){
    const cari=arcCariGridRoz(rozBait);
    if(cari.dijumpai) return rozBait.slice(cari.offsetPertama, cari.offsetPertama+1280);
  }
  const kump=arcGridKumpulanBait();
  const grid=new Uint8Array(1280);
  for(let g=0;g<10;g++) grid.set(kump, g*128);
  return grid;
}

'''
html = ganti(html, "/* ================= Bina main.spl ================= */", GRID_JS + "/* ================= Bina main.spl ================= */")

# 12d. arcHuraiRoz: sertakan bait .roz asal (untuk baca grid 6).
html = ganti(html,
  "  return { sekolah, tahun, namaPendek, guru, subjek, kelas, bilik };",
  "  return { sekolah, tahun, namaPendek, guru, subjek, kelas, bilik, rozBait }; // v1.2 (semakan grid): bait .roz asal disertakan supaya arcBinaSpl boleh baca grid 6 dari rekod kelas")

# 12e. arcBinaSpl: kira modA AWAL (sebelum kepala) + int32[2]=34 untuk Mod A.
# Susunan penting (AGENTS.md): buang kiraan modA lama DAHULU, kemudian sisip
# kiraan baharu — supaya penanda lama tidak dipadan dalam kod baharu.
html = ganti(html,
  '''  // Mod A hanya bila set nama guru SAMA TEPAT dengan set rujukan 18 guru SK SELAMA.
  const rujukanGuru=Object.keys(ARC_PEMALAR.id.guru);
  const setData=new Set(dataRoz.guru.map(g=>g.nama));
  const modA = setData.size===rujukanGuru.length && rujukanGuru.every(n=>setData.has(n));

  dataRoz.guru.forEach((g, idx)=>{''',
  '''  // (modA sudah dikira di atas, sebelum kepala ditulis.)
  // Grid 6 (dikira sekali sahaja — sama untuk semua guru Mod A).
  const gridEnam = modA ? arcGridEnamBait(dataRoz.rozBait) : null;
  dataRoz.guru.forEach((g, idx)=>{''')
html = ganti(html,
  '''  const bait=[];
  const kepala=arcB64KeBait(ARC_PEMALAR.kepalaB64);
  const dvK=new DataView(kepala.buffer);
  dvK.setInt32(20, tarikhMula.getDate(), true);
  dvK.setInt32(24, tarikhMula.getMonth()+1, true);
  dvK.setInt32(28, tahunMula, true);''',
  '''  // Mod A hanya bila set nama guru SAMA TEPAT dengan set rujukan 18 guru SK SELAMA.
  // (Dikira di sini — sebelum kepala ditulis — kerana Mod A turut tentukan int32[2].)
  const rujukanGuru=Object.keys(ARC_PEMALAR.id.guru);
  const setData=new Set(dataRoz.guru.map(g=>g.nama));
  const modA = setData.size===rujukanGuru.length && rujukanGuru.every(n=>setData.has(n));

  const bait=[];
  const kepala=arcB64KeBait(ARC_PEMALAR.kepalaB64);
  const dvK=new DataView(kepala.buffer);
  dvK.setInt32(20, tarikhMula.getDate(), true);
  dvK.setInt32(24, tarikhMula.getMonth()+1, true);
  dvK.setInt32(28, tahunMula, true);
  // v1.2 (semakan grid): sasaran Mod A = fail asal seller ff42 — int32[2] = 34
  // (d0ec: 6; templat kosong: 289). Mod B kekal 6 (perilaku d0ec yang terbukti berfungsi).
  if(modA) dvK.setInt32(8, ARC_INT32_2_MOD_A, true);''')

# 12f. Grid dalam blok guru (sel 2 dilapis SELEPAS grid 6 — tidak bertindih).
html = ganti(html,
  '''    const panjangSifar = (idx===dataRoz.guru.length-1) ? 1280 : 1284;
    const sifar=new Array(panjangSifar).fill(0);
    if(modA){
      const corak=ARC_PEMALAR.corak[g.nama] || [];
      for(const pasangan of corak){
        const off=pasangan[0]-8, nilai=pasangan[1];
        if(off>=0 && off<sifar.length) sifar[off]=nilai;
      }
    }''',
  '''    const panjangSifar = (idx===dataRoz.guru.length-1) ? 1280 : 1284;
    const sifar=new Array(panjangSifar).fill(0);
    if(modA){
      // v1.2 (semakan grid): grid 6 dari rekod kelas .roz (atau corak tetap
      // sebagai sandaran) — kecuali 3 nama dalam ARC_TIADA_ENAM. Sel 2
      // (corak) dilapis SELEPAS itu: sel 2 semuanya di kawasan sifar
      // corak 6 (posisi 1-13), jadi keduanya tidak bertindih.
      if(ARC_TIADA_ENAM.indexOf(g.nama)<0 && gridEnam){
        for(let i=0;i<1280 && i<sifar.length;i++) sifar[i]=gridEnam[i];
      }
      const corak=ARC_PEMALAR.corak[g.nama] || [];
      for(const pasangan of corak){
        const off=pasangan[0]-8, nilai=pasangan[1];
        if(off>=0 && off<sifar.length) sifar[off]=nilai;
      }
    }''')

# 12g. Bukti Mod A: sasaran kini ff42 (bukan d0ec).
html = ganti(html,
  '''    // Bukti Mod A: bina SEMULA dengan cap masa seller supaya nama .rox sama
    // seperti fail berfungsi — perbandingan yang dijana MESTI berbeza HANYA
    // pada bait tarikh @20..31. Fail serahan sebenar guna cap masa semasa;
    // bezanya dengan bukti hanya pada aksara cap masa dalam nama .rox.''',
  '''    // Bukti Mod A (semakan grid v1.2): sasaran kini FAIL ASAL SELLER ff42
    // (ARC_SPL_ASAL_B64, SHA disemak = ff42f50e… dahulu) — bina SEMULA
    // dengan cap masa seller supaya nama .rox sama seperti fail seller.
    // Perbandingan yang dijana MESTI berbeza HANYA pada bait tarikh
    // @20..31. Fail serahan sebenar guna cap masa semasa; bezanya dengan
    // bukti hanya pada aksara cap masa dalam nama .rox. d0ec (fail
    // berfungsi) DIKEKALKAN sebagai templat laluan kedua tampal-tarikh,
    // bukan lagi sasaran bukti Mod A.''')
html = ganti(html,
  'const templat=arcB64KeBait(ARC_TEMPLAT_SK_SELAMA_B64);',
  'const templat=arcB64KeBait(ARC_SPL_ASAL_B64);')
html = ganti(html,
  'if(arcSha256Hex(templat)!==ARC_TEMPLAT_SK_SELAMA_SHA) throw new Error("Semakan gagal: templat SK SELAMA terbenam tidak sepadan dengan fail yang disahkan (SHA bukan d0ecc4ad…). Jangan teruskan.");',
  'if(arcSha256Hex(templat)!==ARC_SPL_ASAL_SHA) throw new Error("Semakan gagal: fail asal seller terbenam tidak sepadan dengan fail yang disahkan (SHA bukan ff42f50e…). Jangan teruskan.");')
html = ganti(html,
  'berbeza dari fail berfungsi SK SELAMA di luar bait tarikh dan medan nama',
  'berbeza dari fail asal seller SK SELAMA (ff42) di luar bait tarikh dan medan nama')
html = ganti(html,
  "bukti.shaTemplat=ARC_TEMPLAT_SK_SELAMA_SHA;",
  "bukti.shaAsal=ARC_SPL_ASAL_SHA;")

# 12h. Teks bukti Mod A (arcBuktiJanaHtml) + teks tab utama.
html = ganti(html,
  '"— (0 bait: tarikh sama dengan fail berfungsi 1/12/2026)"',
  '"— (0 bait: tarikh sama dengan fail asal seller 1/12/2026)"')
html = ganti(html,
  '— set guru sama tepat 18 guru rujukan; ekor penuh fail berfungsi digunakan.',
  '— set guru sama tepat 18 guru rujukan; ekor penuh fail berfungsi + grid 6 (rekod kelas .roz) + int32[2]=34 digunakan.')
html = ganti(html,
  ' berbeza dari fail berfungsi (1/12/2026): ',
  ' berbeza dari fail asal seller ff42 (1/12/2026): ')
html = ganti(html,
  '<td>SHA-256 fail berfungsi</td>',
  '<td>SHA-256 fail asal seller (ff42)</td>')
html = ganti(html,
  '"+b.shaTemplat+"',
  '"+b.shaAsal+"')
html = ganti(html,
  '(fail berfungsi: "+b.saizTemplat+" bait)',
  '(fail asal seller: "+b.saizTemplat+" bait)')
html = ganti(html,
  'bagi SK SELAMA, main.spl yang dijana mesti sama bait dengan fail berfungsi yang disahkan kecuali bait tarikh',
  'bagi SK SELAMA, main.spl yang dijana mesti sama bait dengan fail asal seller (SHA ff42f50e…) kecuali bait tarikh')
html = ganti(html,
  'Mod A (set guru sama tepat 18 guru SK SELAMA): ekor penuh fail berfungsi + corak blok guru.',
  'Mod A (set guru sama tepat 18 guru SK SELAMA): ekor penuh fail berfungsi + grid 6 dalam blok guru (dari rekod kelas .roz; 3 guru dikecualikan) + int32[2]=34 — sasaran: fail asal seller ff42 (beza 2,851 bait dari fail berfungsi d0ec, yang tetap berfungsi dalam aSc).')

# 12i. Eksport fungsi/pemalar grid + ff42 untuk ujian; komen kepala skrip.
html = ganti(html,
  "  huraiRoz:arcHuraiRoz, binaSpl:arcBinaSpl, binaRox:arcBinaRox, janaDariRoz:arcJanaDariRoz,",
  "  huraiRoz:arcHuraiRoz, binaSpl:arcBinaSpl, binaRox:arcBinaRox, janaDariRoz:arcJanaDariRoz,\n"
  "  cariGridRoz:arcCariGridRoz, gridEnamBait:arcGridEnamBait,\n"
  "  splAsalB64:ARC_SPL_ASAL_B64, splAsalSha:ARC_SPL_ASAL_SHA,\n"
  "  int32_2ModA:ARC_INT32_2_MOD_A, tiadaEnam:ARC_TIADA_ENAM,")
html = ganti(html,
  '''   Laluan tampal-tarikh v1.1 (arcTampalTarikhSpl / arcTampalTahunRox)
   dikekalkan penuh sebagai LALUAN KEDUA + sandaran Portal. */''',
  '''   Laluan tampal-tarikh v1.1 (arcTampalTarikhSpl / arcTampalTahunRox)
   dikekalkan penuh sebagai LALUAN KEDUA + sandaran Portal.
   Semakan grid v1.2: sasaran Mod A kini fail asal seller ff42 (bukan
   d0ec) — grid 6 dari rekod kelas .roz + int32[2]=34 (FORMAT.md §13). */''')

tulis(os.path.join(DIR12, "index.html"), html)
print("index.html v1.2 ditulis:", len(html), "bait")
print("semak: arcBinaSpl ada:", "arcBinaSpl" in html, "| arcHuraiRoz ada:", "arcHuraiRoz" in html)
print("semak: btnSimpanTemplat tiada:", "btnSimpanTemplat" not in html, "| kadTemplat tiada:", "Templat Sekolah (main.spl" not in html)
print("semak: pembaikan bilik ada:", 'indexOf("KELAS;")<0' in html)
