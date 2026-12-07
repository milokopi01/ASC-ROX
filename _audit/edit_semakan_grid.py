# -*- coding: utf-8 -*-
"""Tambah semakan grid v1.2 (sasaran Mod A kini fail asal seller ff42) ke
build_v12.py — corak edit_sekatan.py: tampal seksyen baharu (§12) sebelum
tulis akhir, kemudian jalankan semula build_v12.py.
Idempoten: dilangkau jika sudah digunakan.
Jalankan: python3 edit_semakan_grid.py && python3 build_v12.py"""
import sys

P = 'build_v12.py'
s = open(P, encoding='utf-8').read()

if 'ARC_SPL_ASAL_B64' in s:
    print('LANGKAU (sudah ada): semakan grid')
    sys.exit(0)

SEKSYEN = r"""# ---------- 12. Semakan grid v1.2 (sasaran Mod A kini fail asal seller ff42) ----------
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
  '"<td>SHA-256 fail berfungsi</td>"',
  '"<td>SHA-256 fail asal seller (ff42)</td>"')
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

"""

anchor = 'tulis(os.path.join(DIR12, "index.html"), html)'
n = s.count(anchor)
if n != 1:
    print('GAGAL (jangka 1, jumpa %d): anchor tulis akhir' % n)
    sys.exit(1)
s = s.replace(anchor, SEKSYEN + anchor, 1)
open(P, 'w', encoding='utf-8').write(s)
print('OK: seksyen 12 (semakan grid) ditambah ke build_v12.py')
