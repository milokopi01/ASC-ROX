# -*- coding: utf-8 -*-
"""Kemas kini FORMAT.md + BACA-SAYA.txt untuk semakan grid v1.2
(sasaran Mod A kini fail asal seller ff42).
Jalankan dari folder asc-relief-converter-v1.2/: python3 _audit/edit_dok_grid.py"""
import sys

def langkah(s, nama, lama, baru):
    if baru in s:
        print('LANGKAU (sudah ada):', nama)
        return s
    n = s.count(lama)
    if n != 1:
        print('GAGAL (jangka 1, jumpa %d): %s' % (n, nama))
        sys.exit(1)
    print('OK:', nama)
    return s.replace(lama, baru)

# ================= FORMAT.md =================
f = open('FORMAT.md', encoding='utf-8').read()

f = langkah(f, 'F1 konvensyen sasaran',
"""- **Sasaran = fail berfungsi**, BUKAN fail seller asal
  `main-ff42f50e.spl`: binaan app berbeza dari seller asal sebanyak
  **2,851 bait** — 2,850 daripadanya DALAM blok guru (2766..26476) +
  1 bait @ offset 8 (int32[2]: 6 berfungsi vs 34 seller). Lihat §4.5.""",
"""- **Sasaran Mod A = fail seller asal `main-ff42f50e.spl`** (semakan grid
  v1.2): binaan app kini SAMA BAIK dengan fail seller (0 bait berbeza,
  1/12/2026). Fail berfungsi `main-d0ecc4ad.spl` berbeza dari seller
  sebanyak **2,851 bait** — 2,850 daripadanya DALAM blok guru (2766..26476) +
  1 bait @ offset 8 (int32[2]: 6 berfungsi vs 34 seller). d0ec TETAP
  berfungsi dalam aSc (disahkan 7/12/2026) — sel 6 soal kesetiaan data,
  bukan sah/tidak sah. Lihat §4.5 dan §13.""")

f = langkah(f, 'F2 kepala int32[2]',
"| 0–35 | Kepala (36 bait): int32[0]=149, [1]=365, [2]=6, [3]=-1, [4]=0, **[5]=hari @20, [6]=bulan @24, [7]=tahun @28**, [8]=1 |",
"| 0–35 | Kepala (36 bait): int32[0]=149, [1]=365, [2]=34 (Mod A; d0ec: 6 — §13), [3]=-1, [4]=0, **[5]=hari @20, [6]=bulan @24, [7]=tahun @28**, [8]=1 |")

f = langkah(f, 'F3 Mod A §4.3',
"""- **Mod A** — set nama guru SAMA TEPAT dengan 18 guru rujukan SK
  SELAMA (jadual `ARC_PEMALAR.id.guru`): ekor penuh fail berfungsi
  (`ekorAB64`, 17,809 bait, int32 pertama = 3) + corak `2` dalam blok
  guru (`ARC_PEMALAR.corak`, pasangan [offset, nilai] — offset relatif
  +8 dari permulaan bahagian sifar blok). Hanya SK SELAMA (dan mana-mana
  .roz dengan set guru yang sama tepat) dapat Mod A.""",
"""- **Mod A** — set nama guru SAMA TEPAT dengan 18 guru rujukan SK
  SELAMA (jadual `ARC_PEMALAR.id.guru`): ekor penuh fail berfungsi
  (`ekorAB64`, 17,809 bait, int32 pertama = 3) + grid `6` dalam blok
  guru (dari rekod kelas .roz — `arcCariGridRoz` / `arcGridEnamBait`,
  §13; corak tetap sebagai sandaran) + corak `2` dalam blok
  guru (`ARC_PEMALAR.corak`, pasangan [offset, nilai] — offset relatif
  +8 dari permulaan bahagian sifar blok; sel 2 dilapis SELEPAS grid 6,
  keduanya tidak bertindih) + kepala int32[2] = 34 (`ARC_INT32_2_MOD_A`).
  Hanya SK SELAMA (dan mana-mana .roz dengan set guru yang sama tepat)
  dapat Mod A. 3 guru dikecualikan dari grid 6: ZULKIFLI BIN WAN SEMAN,
  ZAMRI BIN ABDOL RAHMAN, NORLIZA BT DOLLAH (`ARC_TIADA_ENAM`, §13).""")

f = langkah(f, 'F4 bukti §4.4',
"""App bina semula main.spl yang sama dengan **cap masa seller
1796574773** (supaya nama .rox sama seperti fail berfungsi) dan
bandingkan bait demi bait dengan templat terbenam (SHA disemak =
`d0ecc4ad…` dahulu). Beza yang dibenarkan: **bait tarikh @20..31** +
**medan nama tersimpan** (`.rox`/`.roz` — hanya jika tahun sasaran
bukan 2026, cth tampal 2027). Sebarang beza lain → **DISEKAT**, tiada
fail diserahkan. Fail serahan sebenar guna cap masa semasa; bezanya
dengan bukti hanya aksara cap masa dalam nama .rox (juga disemak —
mesti dalam kawasan nama sahaja).

Bukti yang dipaparkan: sekolah + kiraan, mod, senarai bait berbeza,
SHA-256 templat, saiz (mesti sama, 44,304), nama .rox, SHA-256 main.spl
yang dijana.""",
"""App bina semula main.spl yang sama dengan **cap masa seller
1796574773** (supaya nama .rox sama seperti fail seller) dan
bandingkan bait demi bait dengan **fail asal seller terbenam**
(`ARC_SPL_ASAL_B64`, SHA disemak = `ff42f50e…` dahulu). Beza yang
dibenarkan: **bait tarikh @20..31** +
**medan nama tersimpan** (`.rox`/`.roz` — hanya jika tahun sasaran
bukan 2026, cth tampal 2027). Sebarang beza lain → **DISEKAT**, tiada
fail diserahkan. Fail serahan sebenar guna cap masa semasa; bezanya
dengan bukti hanya aksara cap masa dalam nama .rox (juga disemak —
mesti dalam kawasan nama sahaja). Fail berfungsi d0ec DIKEKALKAN sebagai
templat laluan kedua tampal-tarikh (§8), bukan lagi sasaran bukti Mod A.

Bukti yang dipaparkan: sekolah + kiraan, mod, senarai bait berbeza,
SHA-256 fail asal seller, saiz (mesti sama, 44,304), nama .rox, SHA-256 main.spl
yang dijana.""")

f = langkah(f, 'F5 jadual §4.5',
"""| SK SELAMA 1/12/2026, cap masa seller | **SAMA BAIK** fail berfungsi (0 bait berbeza, SHA `d0ecc4ad…`) |
| SK SELAMA 7/12/2026, cap masa seller | tepat **1 bait** @ offset 20 (`01` → `07`) |
| SK SELAMA 1/1/2027, cap masa seller | 2 bait tarikh @24, @28 + 2 bait medan nama (`2026` → `2027` dalam `.rox` dan `.roz`) |
| Jun 7/12/2026, cap masa 1796611097 | **SAMA BAIK** rujukan v4.11 (0 bait berbeza, 18,302 bait, SHA `81eb7c68…`) |
| Jun .rox (label 2025 → 2026) | **SAMA BAIK** .rox rujukan v4.11 (1 bait @290923, SHA `8f3f1f2d…`) |
| Binaan app vs seller asal ff42f50e | **2,851 bait** berbeza: 1 @ offset 8 (int32[2] 6 vs 34) + 2,850 dalam blok guru |""",
"""| SK SELAMA 1/12/2026, cap masa seller | **SAMA BAIK** fail asal seller ff42 (0 bait berbeza, SHA `ff42f50e…`) |
| SK SELAMA 1/12/2026, cap masa seller, vs fail berfungsi d0ec | tepat **2,851 bait** berbeza: 1 @ offset 8 (int32[2] 34 vs 6) + 2,850 dalam blok guru (sel 6) |
| SK SELAMA 7/12/2026, cap masa seller | tepat **1 bait** @ offset 20 (`01` → `07`) vs ff42 1/12/2026 |
| SK SELAMA 1/1/2027, cap masa seller | 2 bait tarikh @24, @28 + 2 bait medan nama (`2026` → `2027` dalam `.rox` dan `.roz`) vs ff42 |
| Jun 7/12/2026, cap masa 1796611097 | **SAMA BAIK** rujukan v4.11 (0 bait berbeza, 18,302 bait, SHA `81eb7c68…`) |
| Jun .rox (label 2025 → 2026) | **SAMA BAIK** .rox rujukan v4.11 (1 bait @290923, SHA `8f3f1f2d…`) |""")

f = langkah(f, 'F6 §6.1 int32[2]',
"| 8 | [2] | 6 | Tidak didokumenkan (nilai tetap) |",
"| 8 | [2] | 6 | Nilai dalam fail berfungsi d0ec (laluan tampal-tarikh — fail itu disalin seketul, jadi nilainya kekal 6). Pembina Mod A tulis **34** (nilai seller ff42, §13); Mod B kekal 6. |")

f = langkah(f, 'F7 §8 templat',
"""Fail `main-d0ecc4ad.spl` (44,304 bait, SHA `d0ecc4ad…`) dibenam sebagai
base64 dalam `index.html` (`ARC_TEMPLAT_SK_SELAMA_B64`). Butang “Guna
main.spl SK SELAMA yang sudah disahkan” (laluan kedua):""",
"""Fail `main-d0ecc4ad.spl` (44,304 bait, SHA `d0ecc4ad…`) dibenam sebagai
base64 dalam `index.html` (`ARC_TEMPLAT_SK_SELAMA_B64`). Fail asal seller
`main-ff42f50e.spl` (44,304 bait, SHA `ff42f50e…`) turut dibenam
(`ARC_SPL_ASAL_B64`) — ia sasaran bukti Mod A (§4.4). Butang “Guna
main.spl SK SELAMA yang sudah disahkan” (laluan kedua):""")

f = langkah(f, 'F8 §8 penutup',
"""Templat ini hanya untuk SK SELAMA. Ia tidak menggantikan main.spl
sekolah lain. Dalam aliran utama, templat yang sama digunakan untuk
bukti Mod A (§4.4).""",
"""Templat ini hanya untuk SK SELAMA. Ia tidak menggantikan main.spl
sekolah lain. Dalam aliran utama, templat d0ec TIDAK lagi digunakan
untuk bukti — bukti Mod A guna fail asal seller ff42 (§4.4).""")

f = langkah(f, 'F9 §12 andaian baharu',
"""- **Mod B dan fail Jun 0 guru belum diuji dalam aSc.** Binaan Jun sama
  bait dengan rujukan v4.11 — tetapi rujukan itu sendiri **SUDAH
  DISAHKAN DITOLAK oleh aSc pada 7/12/2026** (fail 0 guru; §5.4).
  Mod B untuk sekolah lain (dengan guru) masih belum diuji dalam aSc.
  Uji dalam aSc dahulu.""",
"""- **Mod B dan fail Jun 0 guru belum diuji dalam aSc.** Binaan Jun sama
  bait dengan rujukan v4.11 — tetapi rujukan itu sendiri **SUDAH
  DISAHKAN DITOLAK oleh aSc pada 7/12/2026** (fail 0 guru; §5.4).
  Mod B untuk sekolah lain (dengan guru) masih belum diuji dalam aSc.
  Uji dalam aSc dahulu.
- **Grid 6 dalam blok guru (Mod A, §13):** corak dipelajari dari ff42
  dan dipetakan dari rekod kelas .roz (17 kelompok 10×128 bait, pertama
  @257798); 3 guru dikecualikan (peraturan pembeza tidak ditemui —
  SOALAN TERBUKA). Mod B TIDAK guna grid 6 (grid 0 + int32[2]=6,
  perilaku d0ec yang terbukti berfungsi) kerana peraturan pengecualian
  dan corak sekolah lain belum diketahui.
- **int32[2] kepala (Mod A = 34, §13):** maksud belum diketahui; diuji
  dan ditolak sebagai checksum keseluruhan fail, terbitan tarikh, dan
  terbitan saiz. Ia semestinya fungsi kandungan grid 6 atau cop bebas
  kandungan. Mod A tulis 34 (sama bait ff42); Mod B kekal 6.
- **Hipotesis lama "grid dalam rekod guru" adalah SALAH** — grid ada
  dalam rekod KELAS .roz, bukan rekod guru (carian grid dalam rekod
  guru = 0 padanan). Hipotesis bitfield 40 bait ('01 03 FF FF') MATI.""")

SEKSYEN13 = """
## 13. Pemetaan grid guru (semakan v1.2 — sasaran Mod A kini ff42)

Kajian bait demi bait ff42 (seller asal) vs d0ec (fail berfungsi) oleh
prototaip Python v3 (`_audit/prototip_python.py`): SATU-SATUNYA beza =
**2,851 bait** — 1 bait @ offset 8 (int32[2]: 34 vs 6) + 2,850 bait
dalam blok guru (2766..26476). v1.2 membetulkan kedua-duanya untuk Mod A.

### 13.1 Corak sel 6

- Setiap blok guru = **321 slot int32** (guru terakhir 320 slot;
  slot 320 = 0, tidak ditulis).
- Corak: **10 kumpulan × 32 slot**; dalam setiap kumpulan slot 0 = 6,
  slot 1–13 = 0, slot 14–31 = 6 (19 × 10 = **190 sel 6**).
- **15/18 guru** ada tepat 190 sel 6; **3 guru ada 0 sel 6**:
  ZULKIFLI BIN WAN SEMAN, ZAMRI BIN ABDOL RAHMAN, NORLIZA BT DOLLAH.
- Sel `2` (55 kesemuanya, SAMA dalam ff42 dan d0ec) semuanya di kawasan
  sifar corak 6 (posisi 1–13) — sel 2 dan sel 6 TIDAK bertindih, jadi
  sel 2 dilapis SELEPAS sel 6 dalam `arcBinaSpl`.

### 13.2 Sumber grid: rekod KELAS .roz (bukan rekod guru)

- `.roz` MENGANDUNGI grid ini dalam **rekod KELAS** — **17 kelompok**,
  setiap satu 10 blok 128-bait corak-6 tulen (1,280 bait), kelompok
  pertama **@257798**, seragam untuk semua 17 kelas (tiada sel 2).
- Ia BUKAN dalam rekod guru (rekod guru ~270/1,540 bait, carian grid
  = 0 padanan). **Hipotesis lama "grid dalam rekod guru" adalah SALAH.**
- Hipotesis bitfield 40 bait (`'01 03 FF FF'` × 10) MATI — tiada dalam
  `.roz` langsung.
- Jadi grid `.spl` guru = grid struktur waktu sekolah (dari rekod kelas
  `.roz`) + sel 2 pelajaran guru itu.
- `arcCariGridRoz(rozBait)` cari 10 kumpulan corak-6 berturutan dalam
  `.roz` (kumpulan 128 bait); jika dijumpai, `arcGridEnamBait` guna grid
  dari `.roz` itu (untuk SK SELAMA ia sama dengan corak tetap); jika
  tidak dijumpai, guna corak tetap sebagai sandaran. Untuk SK SELAMA,
  kedua-dua laluan hasilkan binaan yang sama bait (disahkan ujian jsdom).

### 13.3 Pengecualian 3 guru — SOALAN TERBUKA

Peraturan pembeza TIDAK ditemui selepas:
- perbandingan bit demi bit rekod guru (260 bait pertama — tiada bendera);
- kiraan kemunculan nama seragam (nama penuh 1×, nama pendek 2× bagi
  semua guru);
- semakan korelasi pelajaran (ZULKIFLI paling banyak pelajaran — 15 sel 2
  — tetapi 0 sel 6; NORLIZA 0 pelajaran 0 sel 6; 8 guru lain 0 pelajaran
  tetapi ADA sel 6).

Maka v1.2 guna **senarai nama dikecualikan** (`ARC_TIADA_ENAM`,
dipelajari dari ff42) untuk Mod A sahaja. **Mod B TIDAK guna grid 6**
(grid 0 + int32[2] = 6, perilaku d0ec yang terbukti berfungsi dalam aSc)
kerana peraturan pengecualian dan corak sekolah lain belum diketahui.

### 13.4 int32[2] kepala — SOALAN TERBUKA

34 (ff42) vs 6 (d0ec) vs 289 (templat kosong). Maksud BELUM diketahui.
Diuji dan DITOLAK sebagai:
- checksum keseluruhan fail (sum bait %256/%251, sum int32 %1000,
  CRC32 %1000 — tiada sepadan);
- terbitan tarikh (ff42 dan d0ec tarikh sama 1/12/2026 tetapi nilai
  berbeza);
- terbitan saiz (kedua-dua 44,304 bait);
- kiraan jadual (18 guru / 25 subjek / 17 kelas / 11 bilik sama).

Ia semestinya fungsi kandungan grid 6 atau cop bebas kandungan.
v1.2: Mod A tulis **34**, Mod B kekal **6**.

### 13.5 Hubungan ff42 vs d0ec

d0ec (fail berfungsi, disahkan Naim 7/12/2026) berbeza dari ff42 tepat
2,851 bait (@8 + 2,850 grid) — dan **tetap berfungsi dalam aSc**.
Sel 6 soal **kesetiaan data** (binaan app kini sama bait dengan fail
seller asal), bukan sah/tidak sah. Mod B kekal pada perilaku d0ec
(grid 0 + int32[2]=6) sehingga ada fail rujukan sekolah lain.
"""
if '## 13. Pemetaan grid guru' not in f:
    f = f.rstrip('\n') + '\n' + SEKSYEN13
    print('OK: F10 seksyen 13 ditambah')
else:
    print('LANGKAU (sudah ada): F10 seksyen 13')

open('FORMAT.md', 'w', encoding='utf-8').write(f)

# ================= BACA-SAYA.txt =================
b = open('BACA-SAYA.txt', encoding='utf-8').read()

b = langkah(b, 'B1 seksyen semakan grid',
"""Code.gs TIDAK BERUBAH dari v1.0/v1.1 — jangan deploy semula kalau sudah
deploy; kalau belum, deploy sebagai New version pada deployment sedia
ada supaya URL kekal.""",
"""  BARU v1.2 (semakan grid) — sasaran Mod A kini fail asal seller ff42:
    Kajian bait demi bait (prototaip Python v3 dalam
    _audit/prototip_python.py) membuktikan binaan app berbeza dari
    fail seller asal main-ff42f50e.spl hanya 2,851 bait: 1 bait @
    offset 8 (int32[2]: 6 vs 34) + 2,850 bait dalam blok guru (sel 6).
    v1.2 membetulkan kedua-duanya untuk Mod A:
      * Grid 6: setiap blok guru 321 slot int32; corak 10 kumpulan
        x 32 slot (slot 0 = 6, slot 1-13 = 0, slot 14-31 = 6) =
        190 sel 6. SUMBER: rekod KELAS dalam .roz — 17 kelompok,
        setiap satu 10 blok 128-bait, kelompok pertama @257798
        (BUKAN rekod guru — hipotesis lama itu SALAH). App baca
        grid dari .roz itu sendiri; jika tidak dijumpai, guna
        corak tetap sebagai sandaran.
      * 3 guru dikecualikan (0 sel 6): ZULKIFLI BIN WAN SEMAN,
        ZAMRI BIN ABDOL RAHMAN, NORLIZA BT DOLLAH. Peraturan
        pembeza TIDAK ditemui (soalan terbuka — lihat FORMAT.md
        §13). Mod B TIDAK guna grid 6 kerana peraturan
        pengecualian dan corak sekolah lain belum diketahui.
      * int32[2] kepala: Mod A tulis 34 (ff42), Mod B kekal 6
        (d0ec). Maksud nilai ini BELUM diketahui (soalan terbuka
        — hipotesis checksum/tarikh/saiz sudah diuji dan ditolak).
    Panel BUKTI Mod A kini banding dengan fail asal seller ff42
    (dibenam dalam app); d0ec DIKEKALKAN sebagai templat laluan
    kedua tampal-tarikh sahaja. Fail berfungsi d0ec tetap
    berfungsi dalam aSc — sel 6 soal kesetiaan data, bukan
    sah/tidak sah.

Code.gs TIDAK BERUBAH dari v1.0/v1.1 — jangan deploy semula kalau sudah
deploy; kalau belum, deploy sebagai New version pada deployment sedia
ada supaya URL kekal.""")

b = langkah(b, 'B2 langkah 5 bukti',
"""       - SK SELAMA (Mod A): main.spl yang dijana dibandingkan
         dengan fail berfungsi terbenam (SHA disemak dahulu) —
         MESTI berbeza HANYA pada bait tarikh @20/24/28 (+ medan
         nama tersimpan jika tahun sasaran bukan 2026). Jika lebih,
         app SEKAT — tiada fail diserahkan.""",
"""       - SK SELAMA (Mod A): main.spl yang dijana dibandingkan
         dengan fail asal seller terbenam ff42 (SHA disemak dahulu) —
         MESTI berbeza HANYA pada bait tarikh @20/24/28 (+ medan
         nama tersimpan jika tahun sasaran bukan 2026). Jika lebih,
         app SEKAT — tiada fail diserahkan.""")

b = langkah(b, 'B3 ditolak Mod A',
"""  * Mod A: main.spl yang dijana berbeza dari fail berfungsi di luar
    bait tarikh dan medan nama — DISEKAT, tiada fail diserahkan.""",
"""  * Mod A: main.spl yang dijana berbeza dari fail asal seller (ff42)
    di luar bait tarikh dan medan nama — DISEKAT, tiada fail diserahkan.""")

b = langkah(b, 'B4 amaran jujur 1',
"""  1. Sasaran app ialah fail BERFUNGSI main-d0ecc4ad.spl (44,304 bait,
     SHA d0ecc4ad…), BUKAN fail seller asal main-ff42f50e.spl. Beza
     dengan seller asal: 2,851 bait — 2,850 daripadanya DALAM blok
     guru (2766..26476) + 1 bait @ offset 8 (int32[2]: 6 berfungsi
     vs 34 seller). Fail berfungsi itulah yang Naim sahkan relief
     jalan dalam aSc pada 7/12/2026.""",
"""  1. Sasaran Mod A ialah fail ASAL SELLER main-ff42f50e.spl (44,304
     bait, SHA ff42f50e…) — binaan app kini SAMA BAIK dengannya
     (0 bait berbeza, 1/12/2026). Fail berfungsi main-d0ecc4ad.spl
     berbeza dari seller asal 2,851 bait (1 @ offset 8 + 2,850
     sel 6 dalam blok guru) — dan TETAP berfungsi dalam aSc
     (Naim sahkan relief jalan pada 7/12/2026). Sel 6 soal
     kesetiaan data, bukan sah/tidak sah. Dua soalan masih
     TERBUKA (FORMAT.md §13): peraturan pengecualian 3 guru
     tanpa sel 6, dan maksud int32[2] (34 vs 6 vs 289).""")

b = langkah(b, 'B5 ujian',
"""  Ujian jsdom dalam _test/ mengesahkan bait demi bait:
  SK SELAMA 1/12/2026 = SAMA BAIK d0ecc4ad (0 bait berbeza);
  7/12/2026 = tepat 1 bait @ offset 20; .rox = SAMA BAIK 2579c548;""",
"""  Ujian jsdom dalam _test/ mengesahkan bait demi bait:
  SK SELAMA 1/12/2026 = SAMA BAIK fail asal seller ff42 (0 bait
  berbeza); vs d0ec = tepat 2,851 bait berbeza (termasuk @8);
  grid: 15 guru tepat 190 sel 6, 3 guru 0 sel 6, sel 2 kekal 55,
  grid .roz 17 kelompok @257798, int32[2] Mod A = 34 / Mod B = 6;
  7/12/2026 vs ff42 = tepat 1 bait @ offset 20; .rox = SAMA BAIK 2579c548;""")

b = langkah(b, 'B6 kiraan ujian',
"""  Jalankan DUA KALI: node _test/ujian-arc3.cjs — 108/108 lulus
  dua kali (7/12/2026).""",
"""  Jalankan DUA KALI: node _test/ujian-arc3.cjs — 126/126 lulus
  dua kali (7/12/2026).""")

b = langkah(b, 'B7 CDP',
"""  Audit Chromium sebenar (_test/audit-cdp.cjs, puppeteer-core):
  muat naik .roz sebenar -> Jana -> muat turun ZIP sebenar
  (main.spl 44,304 bait, 7/12/2026, beza hanya @20 + digit cap
  masa; .rox SAMA BAIK seller) + sekatan Jun di DOM — 17/17 lulus.""",
"""  Audit Chromium sebenar (_test/audit-cdp.cjs, puppeteer-core):
  muat naik .roz sebenar -> Jana -> muat turun ZIP sebenar
  (main.spl 44,304 bait, 7/12/2026, int32[2]=34, beza vs ff42
  hanya @20 + digit cap masa; .rox SAMA BAIK seller) + sekatan
  Jun di DOM — 17/17 lulus.""")

open('BACA-SAYA.txt', 'w', encoding='utf-8').write(b)
print('SELESAI: FORMAT.md + BACA-SAYA.txt dikemas kini')
