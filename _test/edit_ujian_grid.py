# -*- coding: utf-8 -*-
"""Kemas kini _test/ujian-arc3.cjs untuk semakan grid v1.2 (sasaran Mod A
kini fail asal seller ff42, bukan d0ec). Jangan buang ujian sedia ada
yang masih sah — hanya tukar sasaran + tambah §3b (grid).
Jalankan: python3 edit_ujian_grid.py"""
import sys

P = 'ujian-arc3.cjs'
s = open(P, encoding='utf-8').read()

def langkah(nama, lama, baru):
    global s
    if baru in s:
        print('LANGKAU (sudah ada):', nama)
        return
    n = s.count(lama)
    if n != 1:
        print('GAGAL (jangka 1, jumpa %d): %s' % (n, nama))
        sys.exit(1)
    s = s.replace(lama, baru)
    print('OK:', nama)

# --- 1. Muat ff42 + SHA ---
langkah('1a muat ff42',
'const splBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-d0ecc4ad.spl");',
'const splBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-d0ecc4ad.spl");\nconst splSellerBuf = fs.readFileSync("/home/hatch/workspace/user/files/main-ff42f50e.spl");')
langkah('1b SHA ff42',
'const SHA_SPL = "d0ecc4ad1f0a7d6fd13719eabe7f0bdfc601e87f157f3a1beba8a2a1a262e33f";',
'const SHA_SPL = "d0ecc4ad1f0a7d6fd13719eabe7f0bdfc601e87f157f3a1beba8a2a1a262e33f";\nconst SHA_SPL_SELLER = "ff42f50e40ef611e0c1bfdc50777a62824c4737854c2c01f7cf608abf558402e";')

# --- 2. §0: ff42 terbenam + d0ec kekal + pemalar grid ---
langkah('2 §0 ff42 terbenam',
'''  uji("zip v1.1 tidak berubah (SHA 7c223f42…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.1-Tukar-Tarikh-Sahaja.zip")) === SHA_ZIP_V11);''',
'''  uji("zip v1.1 tidak berubah (SHA 7c223f42…)", sha(fs.readFileSync("/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/Penukar-Relief-aSc-v1.1-Tukar-Tarikh-Sahaja.zip")) === SHA_ZIP_V11);
  uji("fail asal seller ff42 terbenam (SHA ff42f50e…)", ARC1.splAsalSha === SHA_SPL_SELLER && sha(ARC1.b64KeBait(ARC1.splAsalB64)) === SHA_SPL_SELLER, ARC1.splAsalSha);
  uji("templat d0ec masih terbenam untuk laluan tampal-tarikh", ARC1.templatSkSelamaSha === SHA_SPL && sha(ARC1.b64KeBait(ARC1.templatSkSelamaB64)) === SHA_SPL);
  uji("pemalar grid: int32[2] Mod A = 34, 3 nama TIADA_ENAM", ARC1.int32_2ModA === 34 && JSON.stringify(ARC1.tiadaEnam) === JSON.stringify(["ZULKIFLI BIN WAN SEMAN", "ZAMRI BIN ABDOL RAHMAN", "NORLIZA BT DOLLAH"]), JSON.stringify(ARC1.tiadaEnam));
  uji("fungsi grid dieksport (cariGridRoz/gridEnamBait)", typeof ARC1.cariGridRoz === "function" && typeof ARC1.gridEnamBait === "function");''')

# --- 3. §1: SHA ff42 + pembantu hurai blok guru ---
langkah('3a §1 SHA ff42',
'''  uji("SHA-256 main.spl asal = d0ecc4ad…", ARC1.sha256Hex(spl) === SHA_SPL, ARC1.sha256Hex(spl).slice(0, 16));''',
'''  uji("SHA-256 main.spl asal = d0ecc4ad…", ARC1.sha256Hex(spl) === SHA_SPL, ARC1.sha256Hex(spl).slice(0, 16));
  const splSeller = keBaitJsdom(splSellerBuf);
  uji("SHA-256 fail asal seller = ff42f50e…", ARC1.sha256Hex(splSeller) === SHA_SPL_SELLER, ARC1.sha256Hex(splSeller).slice(0, 16));''')
langkah('3b pembantu huraiBlokGuru',
'''  const rozJun = keBaitJsdom(rozJunBuf);''',
'''  const rozJun = keBaitJsdom(rozJunBuf);
  // Hurai blok guru dari main.spl (offset 2766; blok = nama + 1 + 1 + 1284/1280 bait sifar) -> [{nama, sel6, sel2}]
  const huraiBlokGuru = (splBait) => {
    const dv = new window.DataView(splBait.buffer, splBait.byteOffset, splBait.byteLength);
    const senarai = [];
    let off = 2766;
    for (let idx = 0; idx < 18; idx++) {
      const n = splBait[off];
      const nama = String.fromCharCode.apply(null, splBait.subarray(off + 1, off + 1 + n));
      off += 1 + n + 8;
      const pan = (idx === 17) ? 1280 : 1284;
      let c6 = 0, c2 = 0;
      for (let k = 0; k < pan; k += 4) { const v = dv.getInt32(off + k, true); if (v === 6) c6++; else if (v === 2) c2++; }
      senarai.push({ nama, sel6: c6, sel2: c2 });
      off += pan;
    }
    return senarai;
  };''')

# --- 4. §3: sasaran ff42 + hubungan d0ec ---
langkah('4a §3 tajuk',
'''  /* §3 — E2E SK SELAMA 1/12/2026 (cap masa seller) = SAMA BAIK d0ecc4ad */''',
'''  /* §3 — E2E SK SELAMA 1/12/2026 (cap masa seller) = SAMA BAIK fail asal seller ff42 (semakan grid v1.2) */''')
langkah('4b §3 SHA ff42',
'''  uji("jana 1/12/2026: main.spl SAMA BAIK d0ecc4ad (SHA)", sha(j1.spl) === SHA_SPL, sha(j1.spl).slice(0, 16));''',
'''  uji("jana 1/12/2026: main.spl SAMA BAIK fail asal seller ff42 (SHA)", sha(j1.spl) === SHA_SPL_SELLER, sha(j1.spl).slice(0, 16));
  uji("jana 1/12/2026: bukti shaAsal = ff42f50e…", j1.bukti.shaAsal === SHA_SPL_SELLER, j1.bukti.shaAsal);''')
langkah('4c §3 hubungan d0ec',
'''  uji("namaRoxDariSpl baca nama dari spl", ARC1.namaRoxDariSpl(j1.spl) === "1796574773_SK SELAMA 2026.rox", ARC1.namaRoxDariSpl(j1.spl));''',
'''  uji("namaRoxDariSpl baca nama dari spl", ARC1.namaRoxDariSpl(j1.spl) === "1796574773_SK SELAMA 2026.rox", ARC1.namaRoxDariSpl(j1.spl));
  const bD0 = bezaBait(j1.spl, spl);
  uji("jana 1/12/2026: vs fail berfungsi d0ec = tepat 2,851 bait berbeza, termasuk @8", bD0.beza.length === 2851 && bD0.beza.includes(8), "beza=" + bD0.beza.length + " @8:" + bD0.beza.includes(8) + " pertama=" + JSON.stringify(bD0.beza.slice(0, 4)));''')

# --- 5. §3b baharu: grid guru ---
langkah('5 §3b grid',
'''  /* §4 — 7/12/2026: tepat 1 bait @20; cap masa lain tetap lulus bukti */''',
'''  /* §3b — Grid guru (sel 6) + int32[2] (semakan v1.2, sasaran ff42) */
  const gridRoz = ARC1.cariGridRoz(roz);
  uji("grid .roz ditemui: 17 kelompok, offset pertama 257798", gridRoz.dijumpai === true && gridRoz.offsetPertama === 257798 && gridRoz.bilanganKelompok === 17, JSON.stringify(gridRoz));
  const gridBait = ARC1.gridEnamBait(roz);
  let kiraEnamGrid = 0;
  for (let i = 0; i < 1280; i += 4) if (gridBait[i] === 6) kiraEnamGrid++;
  uji("gridEnamBait: 1280 bait, tepat 190 sel 6", gridBait.length === 1280 && kiraEnamGrid === 190, gridBait.length + " bait / " + kiraEnamGrid + " sel 6");
  const gridTiada = ARC1.cariGridRoz(new window.Uint8Array([1, 2, 3, 4, 5]));
  uji("cariGridRoz: tiada grid dalam bait rawak", gridTiada.dijumpai === false && gridTiada.offsetPertama === -1 && gridTiada.bilanganKelompok === 0);
  const blokJ1 = huraiBlokGuru(j1.spl);
  const blokD0 = huraiBlokGuru(spl);
  uji("grid: 15 guru tepat 190 sel 6 setiap seorang", blokJ1.filter((b) => b.sel6 === 190).length === 15, JSON.stringify(blokJ1.map((b) => b.nama + "=" + b.sel6)));
  const TIADA_ENAM = ["ZULKIFLI BIN WAN SEMAN", "ZAMRI BIN ABDOL RAHMAN", "NORLIZA BT DOLLAH"];
  uji("grid: 3 guru TIADA_ENAM tepat 0 sel 6", TIADA_ENAM.every((nm) => { const b = blokJ1.find((x) => x.nama === nm); return b && b.sel6 === 0; }), JSON.stringify(blokJ1.filter((b) => b.sel6 === 0).map((b) => b.nama)));
  uji("grid: sel 2 kekal 55 kesemuanya", blokJ1.reduce((a, b) => a + b.sel2, 0) === 55, "jumlah=" + blokJ1.reduce((a, b) => a + b.sel2, 0));
  uji("grid: sel 2 setiap guru SAMA seperti d0ec", blokJ1.every((b, i) => b.sel2 === blokD0[i].sel2 && b.nama === blokD0[i].nama), JSON.stringify(blokJ1.map((b, i) => b.nama + ":" + b.sel2 + "/" + blokD0[i].sel2)));
  uji("grid: d0ec 0 sel 6 untuk SEMUA guru (pengesahan asas)", blokD0.every((b) => b.sel6 === 0), JSON.stringify(blokD0.map((b) => b.sel6)));
  uji("int32[2] Mod A = 34 (ff42)", new window.DataView(j1.spl.buffer, j1.spl.byteOffset, j1.spl.byteLength).getInt32(8, true) === 34, String(new window.DataView(j1.spl.buffer, j1.spl.byteOffset, j1.spl.byteLength).getInt32(8, true)));
  const dataTanpaRoz = Object.assign({}, data);
  delete dataTanpaRoz.rozBait;
  const jTanpaRoz = ARC1.binaSpl(dataTanpaRoz, new Date(2026, 11, 1), 1796574773);
  uji("grid sandaran: binaSpl tanpa rozBait (corak tetap) tetap SAMA BAIK ff42", sha(jTanpaRoz.spl) === SHA_SPL_SELLER, sha(jTanpaRoz.spl).slice(0, 16));

  /* §4 — 7/12/2026: tepat 1 bait @20; cap masa lain tetap lulus bukti */''')

# --- 6. §4: banding vs ff42 ---
langkah('6 §4 vs ff42',
'''  const b7 = bezaBait(j7.spl, spl);
  uji("jana 7/12/2026: tepat 1 bait berbeza @20 vs fail berfungsi", b7.beza.length === 1 && b7.beza[0] === 20, JSON.stringify(b7.beza));''',
'''  const b7 = bezaBait(j7.spl, splSeller);
  uji("jana 7/12/2026: tepat 1 bait berbeza @20 vs fail asal seller ff42", b7.beza.length === 1 && b7.beza[0] === 20, JSON.stringify(b7.beza));''')

# --- 7. §7 Jun: int32[2] Mod B = 6 ---
langkah('7 §7 int32[2] Mod B',
'''  uji("pembina Jun: ekor int32 pertama = 0 (offset saiz-16474)", dvJun.getInt32(splJun.spl.length - 16474, true) === 0, String(dvJun.getInt32(splJun.spl.length - 16474, true)));''',
'''  uji("pembina Jun: ekor int32 pertama = 0 (offset saiz-16474)", dvJun.getInt32(splJun.spl.length - 16474, true) === 0, String(dvJun.getInt32(splJun.spl.length - 16474, true)));
  uji("pembina Jun: int32[2] Mod B = 6 (bukan 34)", dvJun.getInt32(8, true) === 6, String(dvJun.getInt32(8, true)));''')

# --- 8. §15: aliran portal banding vs ff42 ---
langkah('8 §15 vs ff42',
'''    const bMuat = bezaBait(splMuat, spl);''',
'''    const bMuat = bezaBait(splMuat, splSeller);''')
langkah('8b §15 butir',
'''    aliranButir = "beza-vs-berfungsi=" + JSON.stringify(bMuat.beza) + " (20 + digit cap masa dalam nama) namaRox=" + namaRoxMuat + " shaRox=" + sha(roxMuat).slice(0, 12);''',
'''    aliranButir = "beza-vs-ff42=" + JSON.stringify(bMuat.beza) + " (20 + digit cap masa dalam nama) namaRox=" + namaRoxMuat + " shaRox=" + sha(roxMuat).slice(0, 12);''')

open(P, 'w', encoding='utf-8').write(s)
print('SELESAI: ujian-arc3.cjs dikemas kini')
