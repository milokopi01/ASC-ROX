# FORMAT.md — Peta Format main.spl / .roz / .rox (Penukar Relief aSc v1.2.1)

> **BARU v1.2 — gabungan v1.0 + v1.1.** Pembina main.spl dari .roz
> (`arcHuraiRoz` / `arcBinaSpl` / `arcBinaRox`, §1–§4) dimasukkan
> SEMULA dari v1.0 sebagai aliran UTAMA, dengan tiga pembetulan (§5).
> Laluan tampal-tarikh v1.1 (`arcTampalTarikhSpl` /
> `arcTampalTahunRox`, §6–§7) dikekalkan penuh sebagai LALUAN KEDUA
> + sandaran Portal. Prototaip Python bebas yang mengesahkan peta ini
> bait demi bait ada di `_audit/prototip_python.py`; fail rujukan Jun
> v4.11 ada di `_audit/rujukan_jun411/`.

Fail rujukan:
- `main-d0ecc4ad.spl` — fail berfungsi, 44,304 bait, tarikh mula
  1/12/2026, SHA-256
  `d0ecc4ad1f0a7d6fd13719eabe7f0bdfc601e87f157f3a1beba8a2a1a262e33f`
  (fail yang Naim sahkan relief jalan dalam aSc pada 7/12/2026).
  Fail ini juga dibenam sebagai base64 dalam `index.html`
  (`ARC_TEMPLAT_SK_SELAMA_B64`) — SHA disemak dalam app sebelum guna,
  untuk bukti Mod A (§4.4) dan laluan kedua (§6.4).
- `1796574773_SK_SELAMA_2026.rox` (= salinan `.roz`, SHA
  `2579c548522689cd5889ad58049e3ed8b5a51d7a68252c2780330343b350df3c`)
- `SK_SELAMA_2026.roz` (402,017 bait) — sekolah
  `SEKOLAH KEBANGSAAN SELAMA (K)`, tahun 2026, nama pendek
  `SK SELAMA`, 18 guru / 25 subjek / 17 kelas / 11 bilik.
- `SK_SELAMA_JUN_MASUK_7.40_rehat_20_kosong.roz` (337,459 bait) —
  tahun 2025, **0 guru**, 25 subjek / 17 kelas / 11 bilik, kelas
  termasuk `PPKI 6 EXORA`.
- `main.spl` templat kosong (16,781 bait, tarikh 1/1/1993) — **ditolak**
  oleh app (§6.4). Ekornya (16,474 bait, int32 pertama = 0) digunakan
  sebagai ekor Mod B (§4.3).
- Rujukan Jun v4.11 (`_audit/rujukan_jun411/`): `main.spl` 18,302 bait
  (SHA `81eb7c687f33cc9fd73424976cee62a1dd2bb50af654599f42a1e9143fab058a`,
  tarikh 7/12/2026) + `1796611097_SK SELAMA 2026.rox` 337,459 bait
  (SHA `8f3f1f2df9dec1a1afc94f6b2c3bc14146d76006a1ed02e529320864963d4718`).

## Konvensyen asas

- **int32** = integer 32-bit **little-endian**, bertanda.
- Semua offset diukur dari permulaan fail `main.spl`, melainkan dinyatakan
  sebaliknya.
- **Sasaran Mod A = fail seller asal `main-ff42f50e.spl`** (semakan grid
  v1.2): binaan app kini SAMA BAIK dengan fail seller (0 bait berbeza,
  1/12/2026). Fail berfungsi `main-d0ecc4ad.spl` berbeza dari seller
  sebanyak **2,851 bait** — 2,850 daripadanya DALAM blok guru (2766..26476) +
  1 bait @ offset 8 (int32[2]: 6 berfungsi vs 34 seller). d0ec TETAP
  berfungsi dalam aSc (disahkan 7/12/2026) — sel 6 soal kesetiaan data,
  bukan sah/tidak sah. Lihat §4.5 dan §13.

## 1. Hurai .roz — `arcHuraiRoz`

`arcHuraiRoz(rozBait)` menghurai fail `.roz` aSc dan mengembalikan
`{sekolah, tahun, namaPendek, guru, subjek, kelas, bilik}` — setiap
entri guru/subjek/kelas/bilik ialah `{nama, pendek}`.

| Perkara | Cara hurai |
|---------|-----------|
| Sekolah | teks selepas penanda `#1166` (bait panjang @+5, teks @+6) |
| Tahun | teks selepas penanda `#1167` (bait panjang @+5, teks @+6); mesti 4 digit |
| Nama pendek | teks antara `\|` dan ` - KELAS;` (cth `SK SELAMA`); jika tiada, `""` |
| Subjek | setiap `#3375` → pasangan rentetan selepasnya |
| Guru | setiap `GURU;` → pasangan rentetan selepasnya |
| Kelas | setiap `#3956` → `CLASSTT` dalam 400 bait selepasnya → dua rentetan (nama, pendek) |
| Bilik | setiap `3\|` → **teks `KELAS;` dalam 40 bait selepas j+3** (v1.2, §5.1) → `KELAS;` dalam 60 bait → pasangan rentetan selepasnya |

Pasangan rentetan dicari oleh `arcCariPasangan`: bait `0x02`, kemudian
bait panjang n1 (1–80) + n1 aksara boleh-cetak, kemudian bait panjang
n2 (1–80) + n2 aksara boleh-cetak.

Jika `#1166`/`#1167` tiada, atau tiada guru/subjek/kelas langsung —
fungsi lempar ralat Bahasa Melayu dan app TOLAK fail itu. Jika 0 guru
(cth Jun) tetapi ada subjek/kelas — hurai lulus di peringkat PARSER
sahaja (fungsi ini tidak menyekat); **aliran v1.2 SEKAT fail 0 guru
sepenuhnya** sebelum sebarang binaan (§5.4).

## 2. Bina .rox — `arcBinaRox` / `arcTampalTahunRox`

`.rox` = salinan **bait demi bait** fail `.roz`, dengan satu perubahan
sahaja — label tahun selepas penanda `#1167`:

| Perkara | SK SELAMA 2026 | Jun |
|---------|---------------|-----|
| Penanda | teks ASCII `#1167` (5 bait) | sama |
| Offset penanda | **355465** | **290914** |
| Bait panjang selepas penanda | `04` (panjang 4) | `04` |
| Label tahun | teks ASCII 4 digit @ **355471** | @ **290920** |
| Kemunculan teks tahun dalam fail | tepat 1 (`2026`) | tepat 1 (`2025`) |

- `arcBinaRox` (pembina, v1.0): ganti 4 aksara pada penanda+6; lempar
  ralat jika tiada `#1167`.
- `arcTampalTahunRox` (ketat v1.1, digunakan aliran utama v1.2):
  tepat 1 penanda → ganti 4 aksara; 0 atau >1 penanda → .rox disalin
  tanpa perubahan + amaran jelas; panjang label bukan 4 atau tahun
  lama bukan 4 digit → salin tanpa perubahan + amaran.
- Tahun sasaran = **tahun Tarikh Mula** (bukan tahun asal .roz).
  Jun: label `2025` → `2026` = tepat 1 bait berbeza @290923.
  SK SELAMA 2026 → 2027 = tepat 1 bait @355474 (`6` → `7`).
- `.rox` tiada tarikh tamat. Saiz fail kekal sama dengan `.roz`.

## 3. Peta seksyen main.spl SK SELAMA (44,304 bait)

| Offset | Kandungan |
|--------|-----------|
| 0–35 | Kepala (36 bait): int32[0]=149, [1]=365, [2]=34 (Mod A; d0ec: 6 — §13), [3]=-1, [4]=0, **[5]=hari @20, [6]=bulan @24, [7]=tahun @28**, [8]=1 |
| 36–259 | Prakata (224 bait, teks `Unknown reason` dsb — disalin dari fail berfungsi) |
| 260–… | Kiraan guru (int32) + jadual guru (nama, 1, pendek, 1, 6 bait 0, ID 8 bait, 1 bait 0) |
| 1246 | Kiraan subjek (int32) + jadual subjek (nama, 1, pendek, ID 8 bait) |
| 2082 | Kiraan kelas (int32) + jadual kelas (nama, pendek, ID 8 bait) |
| 2395 | Kiraan bilik (int32) + jadual bilik (nama, pendek, ID 8 bait) |
| 2703 | int32 1 + rentetan `TEST` |
| 2712 | Nama .rox tersimpan (bait panjang + teks) |
| 2742 | Kepala blok guru: 12 bait 0, int32 -1, kiraan guru, int32 0 |
| 2766..26476 | Blok guru (satu blok setiap guru: nama, 1, 1, 1284 bait sifar — 1280 untuk guru terakhir — + corak `2` jika Mod A) |
| 26476 | Nama .roz tersimpan (bait panjang + teks) |
| 26495..44304 | Ekor (17,809 bait, int32 pertama = 3) — Mod A sahaja (§4.3) |

Tarikh Akhir = Tarikh Mula + 364 hari (tidak ditulis dalam fail; hanya
dipaparkan dalam UI dan disimpan dalam rekod Portal).

## 4. Bina main.spl — `arcBinaSpl`

### 4.1 Susunan binaan

Kepala (tarikh ditulis @20/24/28) → prakata → jadual guru/subjek/
kelas/bilik (kiraan + rekod) → `TEST` + nama .rox → kepala blok guru
→ blok guru → nama .roz → ekor. Tarikh Mula mesti tahun 2000–2100
dan bukan 1993; jika tidak fungsi lempar ralat. Selepas binaan,
fungsi sahkan tarikh dalam fail = Tarikh Mula, jika tidak lempar ralat.

### 4.2 Nama tersimpan — TAHUN SASARAN (v1.2, §5.2)

Nama tersimpan guna **tahun Tarikh Mula** (tahun sasaran), bukan tahun
asal `.roz`:

- `.rox`: `"<CAPMASA UNIX>_<NAMA PENDEK> <TAHUN SASARAN>.rox"`
- `.roz`: `"<NAMA PENDEK> <TAHUN SASARAN>.roz"`

Cap masa dijana dari masa semasa (kecuali bukti Mod A yang guna cap
masa seller 1796574773, §4.4). Nama pendek diterbit dari corak
`"|..." — lihat §1. Jika tiada nama pendek, guna `SEKOLAH`.

### 4.3 Mod A / Mod B

- **Mod A** — set nama guru SAMA TEPAT dengan 18 guru rujukan SK
  SELAMA (jadual `ARC_PEMALAR.id.guru`): ekor penuh fail berfungsi
  (`ekorAB64`, 17,809 bait, int32 pertama = 3) + grid `6` dalam blok
  guru (dari rekod kelas .roz — `arcCariGridRoz` / `arcGridEnamBait`,
  §13; corak tetap sebagai sandaran) + corak `2` dalam blok
  guru (`ARC_PEMALAR.corak`, pasangan [offset, nilai] — offset relatif
  +8 dari permulaan bahagian sifar blok; sel 2 dilapis SELEPAS grid 6,
  keduanya tidak bertindih) + kepala int32[2] = 34 (`ARC_INT32_2_MOD_A`).
  Hanya SK SELAMA (dan mana-mana .roz dengan set guru yang sama tepat)
  dapat Mod A. 3 guru dikecualikan dari grid 6: ZULKIFLI BIN WAN SEMAN,
  ZAMRI BIN ABDOL RAHMAN, NORLIZA BT DOLLAH (`ARC_TIADA_ENAM`, §13).
- **Mod B** — selain itu: ekor templat kosong (`ekorKosongB64`, 16,474
  bait, int32 pertama = 0), blok guru dikosongkan (tanpa corak), ID 8
  bait **rawak** (`crypto.getRandomValues`) untuk sebarang nama yang
  tiada dalam jadual ID. **Mod B belum disahkan dalam aSc.**

### 4.4 Bukti Mod A (dalam app, sebelum muat turun)

App bina semula main.spl yang sama dengan **cap masa seller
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
yang dijana.

### 4.5 Bukti kiraan bait (disahkan ujian jsdom `ujian-arc3.cjs`)

| Binaan | Hasil |
|--------|-------|
| SK SELAMA 1/12/2026, cap masa seller | **SAMA BAIK** fail asal seller ff42 (0 bait berbeza, SHA `ff42f50e…`) |
| SK SELAMA 1/12/2026, cap masa seller, vs fail berfungsi d0ec | tepat **2,851 bait** berbeza: 1 @ offset 8 (int32[2] 34 vs 6) + 2,850 dalam blok guru (sel 6) |
| SK SELAMA 7/12/2026, cap masa seller | tepat **1 bait** @ offset 20 (`01` → `07`) vs ff42 1/12/2026 |
| SK SELAMA 1/1/2027, cap masa seller | 2 bait tarikh @24, @28 + 2 bait medan nama (`2026` → `2027` dalam `.rox` dan `.roz`) vs ff42 |
| Jun 7/12/2026, cap masa 1796611097 | **SAMA BAIK** rujukan v4.11 (0 bait berbeza, 18,302 bait, SHA `81eb7c68…`) |
| Jun .rox (label 2025 → 2026) | **SAMA BAIK** .rox rujukan v4.11 (1 bait @290923, SHA `8f3f1f2d…`) |

### 4.6 Bukti Mod B (struktur sahaja)

Kepala 149/365, tarikh @20/24/28 = Tarikh Mula dipilih, saiz fail,
kiraan guru/subjek/kelas/bilik yang dimasukkan, ekor int32 pertama = 0
(offset = saiz − 16,474), amaran jelas "Mod B — belum disahkan dalam
aSc".

## 5. Tiga pembetulan v1.2 (pepijat v1.0)

### 5.1 Pepijat 1 — hurai bilik Jun (punca sebenar disahkan)

v1.0 mensyaratkan teks `" - KELAS;"` dalam 37 bait selepas `"3|"`.
Rekod bilik Jun ialah `"3|KELAS KELAS;"` (tiada `" - "`, nama pendek
medan itu `"KELAS"` bukan `"SK SELAMA"`) — jadi v1.0 baca bilik = 0
dan main.spl Jun cuma 17,998 bait, jadual bilik HILANG. Binaan gaya
v1.0 vs rujukan v4.11 = 9,266 bait berbeza (pertama @1322) + beza saiz
304 bait.

**Baiki:** syarat dilonggarkan kepada teks `"KELAS;"` dalam 40 bait
selepas j+3. Disahkan: 2026 kekal 11 bilik (sama tepat, tiada positif
palsu); Jun pulih jadi 11 bilik (nama sama dengan 2026); main.spl Jun
18,302 bait.

### 5.2 Pepijat 2 — nama tersimpan guna tahun salah

v1.0: `namaRoz`/`namaRox` guna `tahunData` (tahun asal .roz). Jun:
`"1796611097_SK SELAMA 2025.rox"` / `"SK SELAMA 2025.roz"` — tidak
sepadan dengan fail .rox sebenar `"...2026.rox"`. Disahkan dari fail
rujukan Jun: kedua-dua nama tersimpan di dalamnya guna 2026.

**Baiki (peraturan v4.11):** nama tersimpan guna `tahunSasaran` =
tahun Tarikh Mula (§4.2). Untuk SK SELAMA 2026 tiada beza — binaan
kekal sama bait. Nama fail .rox dalam ZIP juga guna tahun sasaran.

### 5.3 Pepijat 3 — ID kelas 'PPKI 6 EXORA' tiada dalam jadual

Jun ada kelas `'PPKI 6 EXORA'` (2026 ada `'PPKI 5 EXORA'`); v1.0 beri
ID rawak — tidak boleh dihasilkan semula. Nilai dalam rujukan v4.11
ialah `1bbbfde81d2d5390`. Nilai ini **TIDAK terbit dari .roz** (tiada
dalam mana-mana .roz) dan **BUKAN hash nama** (MD5/SHA-1/SHA-256/
FNV-1a semua tidak sepadan) — ia nilai rawak sekali sahaja ketika fail
v4.11 dijana.

**Baiki:** sematkan dalam jadual ID (kelas):
`'PPKI 6 EXORA': '1bbbfde81d2d5390'` — dipelajari dari fail rujukan
v4.11, sama seperti semua ID lain dalam jadual yang dipelajari dari
fail berfungsi. Penerimaan aSc untuk fail Jun 0 guru masih belum diuji.

### 5.4 Keputusan aSc 7/12/2026 — fail 0 guru DITOLAK (sekatan aliran)

Fail Jun v4.11 (18,302 bait — dibina tepat seperti prototaip ini, sama
bait dengan rujukan) yang Naim uji dalam aSc pada 7/12/2026 **DITOLAK**
dengan mesej tepat:

> "Your substitution data were damaged. The software will start with empty database."

Ini ujian aSc PERTAMA untuk fail Jun, dan ia GAGAL. Siasatan bait demi
bait (Jun v4.11 vs fail berfungsi 2026 vs templat kosong):

- Kepala Jun sah (149/365/6), tarikh 7/12/2026, TEST + nama .rox betul.
- Ekor Jun **SAMA BAIK sepenuhnya** dengan ekor templat kosong (16,474
  bait, int32 pertama = 0). Templat kosong sendiri dibuka aSc sebagai
  pangkalan data kosong (dialog Academic year), BUKAN "damaged" — jadi
  ekor sahaja bukan punca.
- Laporan "Unfortunately..." SAMA BAIK dalam ketiga-tiga fail — bukan
  punca.
- ID dalam Jun: 53 ID, SEMUA unik, tiada yang sifar; nama
  guru/subjek/kelas/bilik semua unik; kiraan sepadan dengan rekod
  sebenar. Sebab biasa (ID duplikat/sifar, nama duplikat, kiraan tidak
  sepadan, kepala rosak, ekor rosak) semuanya SUDAH ditolak.
- Rekod AJ1 dalam ekor fail berfungsi: 15 rekod, jarak tepat 78 bait —
  data gantian (substitution) adalah data berindeks guru; fail berfungsi
  ada 18 blok guru (dengan nilai `2` menanda pengajaran).
- Satu-satunya perbezaan bermakna yang tinggal: Jun ada **0 guru
  BERGABUNG dengan jadual bukan kosong** (25 subjek / 17 kelas /
  11 bilik dengan data pelajaran) — jadual ada pelajaran tetapi tiada
  guru adalah tidak konsisten bagi aSc.

**Kesimpulan: .roz 0 guru TIDAK BOLEH hasilkan main.spl yang aSc
terima.** Punca bukan pepijat binaan — fail itu sah dari segi struktur
— tetapi aSc mengesahkan rujukan silang dan menolak data gantian tanpa
guru.

**Tingkah laku v1.2 (mengatasi "benarkan jana dengan amaran"):**

1. Aliran utama (Hantar .roz Sahaja): jika hurai menghasilkan
   `guru.length === 0`, SEKAT SEPENUHNYA — jangan jana main.spl,
   jangan jana .rox, jangan hasilkan ZIP. Mesej Bahasa Melayu yang
   jelas dipaparkan, dengan ringkasan yang dibaca (sekolah, tahun,
   0 guru / 25 subjek / 17 kelas / 11 bilik) supaya pengguna faham
   ia bukan ralat baca fail. Sekatan dibuat di dua tempat: semasa
   fail dipilih (mesej + butang Jana dilumpuhkan) dan dalam
   `arcJanaDariRoz` sendiri (`arcSemakAdaGuru`, kod ralat
   `TIADA_GURU`).
2. Mod Portal: SEKAT di dua tempat — (a) ketika guru hantar
   permohonan 0 guru (penyerahan ditolak, supaya tiada permohonan
   mati), dan (b) ketika admin tekan Generate (semak semula
   `guru.length === 0` sebelum bina; pertahanan mendalam untuk
   permohonan lama — butang Jana juga dilumpuhkan semasa permohonan
   dipilih).
3. Laluan kedua tampal-tarikh TIDAK terjejas (ia guna main.spl
   berfungsi yang sudah ada guru).
4. Sandaran tampal-tarikh TIDAK digunakan untuk 0 guru — sekatan
   adalah mutlak (`arcKod === "TIADA_GURU"` melangkau sandaran).
5. Pembina (`arcBinaSpl` / `arcBinaRox`) KEKAL boleh membina Jun —
   ujian unit "Jun sama bait dengan rujukan v4.11 (18,302 bait,
   7/12/2026, cap masa 1796611097)" dikekalkan sebagai bukti ketepatan
   pembina, dengan komen jelas dalam ujian bahawa ia BUKAN lesen
   untuk menyerahkan fail itu (aSc menolaknya; aliran menyekatnya).

## 6. Tampalan tarikh main.spl — `arcTampalTarikhSpl` (laluan kedua v1.1)

### 6.1 Kepala — 36 bait (offset 0–35)

| Offset | int32 | Nilai (fail berfungsi) | Maksud |
|--------|-------|------------------------|--------|
| 0 | [0] | 149 | Tidak didokumenkan (nilai tetap — **disahkan, tidak diubah**) |
| 4 | [1] | 365 | Liputan hari (365 hari — **disahkan, tidak diubah**) |
| 8 | [2] | 6 | Nilai dalam fail berfungsi d0ec (laluan tampal-tarikh — fail itu disalin seketul, jadi nilainya kekal 6). Pembina Mod A tulis **34** (nilai seller ff42, §13); Mod B kekal 6. |
| 12 | [3] | -1 | Tidak didokumenkan (nilai tetap) |
| 16 | [4] | 0 | Tidak didokumenkan (nilai tetap) |
| 20 | [5] | hari | **Hari Tarikh Mula** (1–31) — **ditampal** |
| 24 | [6] | bulan | **Bulan Tarikh Mula** (1–12) — **ditampal** |
| 28 | [7] | tahun | **Tahun Tarikh Mula** (cth 2026) — **ditampal** |
| 32 | [8] | 1 | Tidak didokumenkan (nilai tetap) |

Tarikh Akhir = Tarikh Mula + 364 hari (tidak ditulis dalam fail; hanya
dipaparkan dalam UI dan disimpan dalam rekod Portal).

### 6.2 Apa yang diubah — dan apa yang TIDAK diubah

Fungsi ini menyalin keseluruhan fail (`new Uint8Array(baitAsal)`),
kemudian menulis tiga int32 di offset 20, 24 dan 28 sahaja:

```js
dv.setInt32(20, tarikhMula.getDate(), true);      // hari
dv.setInt32(24, tarikhMula.getMonth() + 1, true); // bulan
dv.setInt32(28, tarikhMula.getFullYear(), true);  // tahun
```

Segala-galanya — jadual guru, subjek, kelas, bilik, blok guru, ekor,
teks laporan — **tidak disentuh langsung** kerana ia tidak dibaca pun
oleh fungsi ini, apatah lagi ditulis.

### 6.3 Bukti kiraan bait (disahkan ujian jsdom)

| Tampalan | Bait berubah | Butiran |
|----------|--------------|---------|
| 1/12/2026 → **7/12/2026** | **tepat 1 bait** | offset 20: `01` → `07`. Bulan (12) dan tahun (2026) sama — bait 24..31 tidak berubah. |
| 1/12/2026 → **1/1/2027** | **tepat 2 bait** | offset 24: `0C` → `01` (bulan 12 → 1); offset 28: `EA` → `EB` (tahun 2026 = 0x07EA → 2027 = 0x07EB, bait rendah sahaja berubah; bait 29..31 kekal `07 00 00`). |
| 1/12/2026 → **29/2/2028** | 3 bait | offset 20: `01` → `1D` (29); offset 24: `0C` → `02`; offset 28: `EA` → `EC`. Tarikh akhir = 29/2/2028 + 364 hari = **27/2/2029**. |

Dalam semua kes: saiz fail kekal **44,304 bait**, kepala kekal
**149/365**, dan semua bait yang berubah terletak dalam **offset
20..31**. Fungsi ini menolak hasil jika lebih 12 bait berubah atau ada
bait berubah di luar 20..31.

### 6.4 Semakan sebelum tampal (fail ditolak dengan mesej Bahasa Melayu)

`arcSahkanSpl` menyemak, mengikut turutan:

1. Panjang fail sekurang-kurangnya 36 bait.
2. Kepala int32[0] = 149 dan int32[1] = 365 — jika tidak:
   “Fail ini bukan main.spl yang sah — kepala fail bukan 149/365…”
3. Tarikh yang dibaca ialah tarikh kalendar yang sah
   (cth 31/2 ditolak; 29/2 hanya pada tahun lompat).
4. Tarikh **1/1/1993** ditolak: “Ini templat kosong (1/1/1993), bukan
   fail main.spl yang berfungsi — sila muat naik main.spl yang sudah
   berfungsi dalam aSc.”
5. Tarikh Mula sasaran: mesti tarikh kalendar sah, tahun 2000–2100,
   bukan 1993.

### 6.5 Semakan selepas tampal (sebelum muat turun dibenarkan)

1. Tarikh yang dibaca semula dari salinan = tarikh sasaran.
2. Kepala masih 149/365 (semak penuh `arcSahkanSpl` diulang).
3. Saiz salinan = saiz asal.
4. Bait berubah ≤ 12, semuanya dalam offset 20..31.
5. SHA-256 sebelum/selepas dikira (SHA-256 tulen JS, segerak) dan
   dipaparkan sebagai bukti.

## 7. Tampalan tahun .rox — `arcTampalTahunRox` (laluan kedua)

Lihat §2 — peraturan sama: tepat 1 penanda `#1167` → ganti 4 aksara
tahun pada penanda+6; jika tidak, salin tanpa perubahan + amaran.
Bukti yang dipaparkan: offset label tahun, tahun lama → baharu, saiz
sama. `.rox` tiada tarikh tamat.

## 8. Templat SK SELAMA terbenam (bukti Mod A + laluan kedua)

Fail `main-d0ecc4ad.spl` (44,304 bait, SHA `d0ecc4ad…`) dibenam sebagai
base64 dalam `index.html` (`ARC_TEMPLAT_SK_SELAMA_B64`). Fail asal seller
`main-ff42f50e.spl` (44,304 bait, SHA `ff42f50e…`) turut dibenam
(`ARC_SPL_ASAL_B64`) — ia sasaran bukti Mod A (§4.4). Butang “Guna
main.spl SK SELAMA yang sudah disahkan” (laluan kedua):

1. Memerlukan fail .roz dimuat naik dahulu.
2. Semak nama sekolah dalam .roz = `SEKOLAH KEBANGSAAN SELAMA (K)`.
   Sekolah lain **ditolak** — mereka mesti muat naik main.spl sendiri.
3. Semak SHA-256 templat terbenam = `d0ecc4ad…` sebelum guna.

Templat ini hanya untuk SK SELAMA. Ia tidak menggantikan main.spl
sekolah lain. Dalam aliran utama, templat d0ec TIDAK lagi digunakan
untuk bukti — bukti Mod A guna fail asal seller ff42 (§4.4).

## 9. Mod Portal — Generate = bina dari .roz (pembina v1.2)

1. Guru hantar permohonan seperti biasa (Kod Sekolah + Nama Pendek +
   fail .roz). **Permohonan 0 guru DITOLAK di peringkat hantar**
   (hurai + `arcSemakAdaGuru` sebelum `submit`) — supaya tiada
   permohonan mati. Backend tidak berubah — binaan dibuat di client.
2. Admin pilih permohonan: app ambil `.roz` dari backend dan hurai
   terus (ringkasan + mod jangkaan A/B dipaparkan). **Tiada templat
   diperlukan lagi** — UI Templat Sekolah v1.1 dibuang. Jika
   permohonan itu 0 guru (permohonan lama), butang Jana dilumpuhkan
   dan mesej sekatan dipaparkan.
3. Admin tekan Jana: app semak semula 0 guru, kemudian
   `arcJanaDariRoz(roz, tarikhMula)` bina main.spl + .rox, kemudian
   hantar hasil ke backend melalui `uploadHasil`.
4. **Sandaran:** jika pembina gagal untuk sesuatu .roz, app cuba
   `arcTampalTarikhSpl` pada templat lama sekolah itu (jika admin
   pernah simpan dalam v1.1 — fungsi `arcTemplatSimpan`/`arcTemplatBaca`
   dikekalkan untuk tujuan ini sahaja) dan paparkan amaran kuning
   yang jelas. Jika tiada templat lama, permohonan tidak dapat di-Jana.
   **Sandaran TIDAK digunakan untuk 0 guru** — sekatan mutlak.
5. PIN admin 202020 dan semakan server-side kekal seperti v1.0/v1.1.
   Nama .rox dalam ZIP guru dibaca dari dalam main.spl itu sendiri
   (`arcNamaRoxDariSpl`) supaya sepadan dengan nama tersimpan.

## 10. Nama fail tersimpan (format seller, peraturan v4.11)

- `.rox`: `"<CAPMASA UNIX SEMASA>_<NAMA PENDEK> <TAHUN SASARAN>.rox"`
  — cth `1796574773_SK SELAMA 2026.rox` (cap masa seller asal;
  app guna cap masa semasa).
- `.roz` tersimpan: `"<NAMA PENDEK> <TAHUN SASARAN>.roz"` —
  cth `SK SELAMA 2026.roz`.
- Nama pendek diterbit dari corak `"|<NAMA> - KELAS;"` dalam `.roz`
  (cth `SK SELAMA`). Fail main.spl yang dimuat turun mengekalkan
  nama `main.spl`.
- Tahun di sini = tahun Tarikh Mula sasaran (tahun yang ditampal pada
  label #1167 dalam .rox) — **bukan** tahun asal .roz (§5.2).

## 11. Format ZIP keluaran

App menulis sendiri ZIP format **Stored** (tanpa mampatan, kaedah 0)
dengan jadual CRC32 dari polinomial `0xEDB88320` — tiada kebergantungan
CDN, supaya aliran utama jalan luar talian. ZIP mengandungi `main.spl` +
fail `.rox` (nama tersimpan format seller, §10). Disahkan dengan
`unzip -t` dalam ujian.

## 12. Andaian yang ditandakan (belum disahkan — jangan anggap fakta)

- **Corak `2` dalam blok guru (Mod A):** pasangan [offset, nilai]
  dipelajari dari fail berfungsi; maksud setiap `2` tidak didokumenkan
  oleh aSc. Ia hanya disalin — app tidak mentafsirnya.
- **ID 8 bait (Mod A + jadual ID):** semua ID (guru/subjek/kelas/bilik,
  termasuk `PPKI 6 EXORA` §5.3) dipelajari dari fail berfungsi/rujukan
  v4.11; ia nilai yang direkodkan, bukan terbitan dari nama atau .roz.
- **Ekor Mod A (17,809 bait):** disalin seketul dari fail berfungsi;
  kandungannya (teks laporan dsb) tidak dihurai oleh app.
- **int32[0]=149, [2]=6, [3]=-1, [8]=1:** nilai tetap yang disalin;
  maksudnya tidak didokumenkan.
- **Mod B dan fail Jun 0 guru belum diuji dalam aSc.** Binaan Jun sama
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
  guru = 0 padanan). Hipotesis bitfield 40 bait ('01 03 FF FF') MATI.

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

## 14. v1.2.1 — Label tahun sesi "YYYY/YYYY" + penanda "GURU/KELAS <PENDIK>;" (SMK Jitra)

Punca: fail `.roz` SMK Jitra
(`JADUAL_WAKTU_FASA_10_EDISI_OGOS_SMK_JITRA_2026.roz`, 766,209 bait)
ditolak v1.2 — ralat "Tahun dalam fail .roz tidak sah (2026/2027)".
Semua fakta di bawah disahkan bait demi bait dengan Python bebas
(`_audit/patch_v121.py`, `patch_v121b.py`) dan ujian jsdom
`_test/ujian-arc4.cjs` (82/82, dua larian).

### 14.1 Label tahun sesi

- Label `#1167` dalam fail Jitra ialah **"2026/2027"** (9 aksara),
  bukan "2026". Konteks: `\x05#1167\x092026/2027\x05#1166`.
- `arcHuraiRoz` kini terima `/^\d{4}([\/-])\d{4}$/` — tahun = 4 digit
  pertama ("2026"); label mentah disimpan sebagai **`tahunLabel`**
  (dipaparkan dalam ringkasan: "2026 (2026/2027)") dan
  `arcBacaInfoRoz` juga mengembalikan `tahunLabel`. Format lain
  (cth "202X", "2026/27") masih ditolak seperti sebelum ini.
- `.rox` label 9 aksara **TIDAK diubah**: `arcBinaRox` kini pulangkan
  salinan tanpa ubah jika panjang label != 4 (elak rosak — menulis 4
  bait ke dalam label 9 aksara akan timpa aksara "/202"). `arcTampalTahunRox`
  sudah selamat; mesej amarannya diperbaiki supaya sebut label sebenar
  ("2026/2027") dan bahawa tiada perubahan diperlukan bila tahun
  sasaran sama dengan 4 digit pertama label. Fail Jitra: `.rox` **sama
  bait** dengan `.roz` (SHA d2ebbad5dc77…, disahkan Python bebas).

### 14.2 Penanda berkategori "GURU <PENDIK>;" / "KELAS <PENDIK>;"

- Fail Jitra tiada "GURU;" langsung (0×) — sebaliknya **"GURU SMKJ;" ×81**.
  Bilik: **"3|KELAS SMKJ;" ×35** (tiada "KELAS;" langsung, 0×).
- `arcHuraiRoz` kini cari penanda **"GURU;" DAN "GURU <TEKS>;"**
  (TEKS 2–30 aksara, tanpa ruang/';') — kedua-duanya lalu
  `arcCariPasangan`/`arcCariPasanganTanpa02` yang sama; jangan kira
  dua kali (guru Jitra: 81 unik disahkan).
- Bilik: gelung "3|" terima teks selepas "3|" yang bermula "KELAS;"
  ATAU sepadan `/^KELAS [^;]{2,30};/`; offset mula rekod dilaraskan
  (k+6 untuk "KELAS;", k+panjang-penanda-penuh untuk "KELAS X;").
- **Nama pendek** (`SMKJ`): jika corak " - KELAS;" tidak jumpa
  apa-apa, diekstrak dari penanda "GURU <TEKS>;" / "KELAS <TEKS>;"
  pertama (TEKS 2–30 aksara) melalui `arcNamaPendekDariPenanda`.
  Sandaran "SEKOLAH" dalam `arcBinaSpl` dan amaran UI bila nama
  pendek kosong dikekalkan.
- Kiraan Jitra yang disahkan: **81 guru, 42 subjek, 34 kelas, 35 bilik**
  (sekolah SEKOLAH MENENGAH KEBANGSAAN JITRA, tahun 2026, label
  "2026/2027", nama pendek SMKJ).

### 14.3 Rekod Jitra TIADA awalan 0x02 — `arcCariPasanganTanpa02`

Penemuan kritikal semasa ujian v1.2.1 (anggaran awal "struktur rekod
SELEPAS penanda SAMA" adalah **tidak lengkap**):

- Rekod SK SELAMA: `… 00×8 \x02\x1e'NAMA…'` — ada bait **0x02**
  sebelum bait panjang nama.
- Rekod Jitra: `… 00×8 \x21'NAMA…'` — **TIADA 0x02** (0x21 = 33 =
  panjang nama). Hanya ~14/81 rekod guru Jitra ada 0x02.
- Kesan: `arcCariPasangan` (syaratkan 0x02) gagal untuk kebanyakan
  rekod Jitra — dan lebih bahaya, ia boleh pulangkan **pasangan
  SALAH dari rekod jiran** dalam tetingkap 400 baitnya. Kes yang
  dibuktikan dengan semakan bait: subjek BACAAN YASSIN dibaca sebagai
  SOLAT dan PERHIMPUNAN dibaca sebagai SEJARAH 3 (pasangan rekod
  SELEPAS, +170–181 bait, melepasi penanda `#3375` seterusnya); bilik
  MAKMAL FIRUS 1/5/6 dibaca sebagai MF2/MF7; guru MUAZ BIN MOHD
  NAJIB dijumpai dua kali.
- Penyelesaian: fungsi baharu **`arcCariPasanganTanpa02`** — imbasan
  telanjang tanpa syarat 0x02, dengan pengesahan ketat: ASCII
  0x20–0x7E sahaja, bait sebelum panjang mesti 0x00 atau 0x02, bait
  selepas nama pendek mesti 0x00, n1 2–80, n2 1–80 (n2 dinaikkan
  20→80 selepas menemui subjek SK SELAMA "PENDIDIKAN JASMANI DAN
  KESIHATAN" yang nama pendeknya rentetan 32 aksara yang sama,
  bait panjang 0x20). Pasangan benar sentiasa padanan ketat PERTAMA
  (nama guru pada offset tetap +43 dari mula rekod, nama bilik +44;
  bait awalan/ID tidak lulus semakan ketat).
- Gelung guru ("GURU;" dan "GURU X;"), subjek dan bilik kini cuba
  imbasan telanjang DAHULU, `arcCariPasangan` sebagai sandaran.
  Disahkan oleh **pelaksanaan Python bebas yang sama logiknya** ke
  atas ketiga-tiga fail: SK SELAMA 18/25/11 sama dengan hasil lama,
  Jun 25/11 sama, Jitra 81/42/35 betul.
- **Pembetulan berkaitan dalam gelung bilik:** `arcBaitKeTeks(rozBait, j+3, 40)`
  bermula pada aksara KEDUA perkataan ("KELAS" dibaca "ELAS") kerana
  "3|" hanya 2 bait — kod lama v1.2 terselamat kerana ia hanya cari
  "KELAS;" di mana-mana dalam 40 bait itu; semakan awalan baharu
  memerlukan `j+2`. Kini diperbaiki.

### 14.4 Dua fakta fail sumber Jitra (bukan pepijat hurai)

- **"PERHIMPUNAN" wujud DUA KALI** sebagai nama subjek dalam `.roz`
  Jitra itu sendiri — hurai dengan setia pulangkan dua kali
  (41 nama unik daripada 42 subjek). Jangan "betulkan" ini.
- **Guru ke-81 "MRY"/"MRY" adalah rekod sebenar** — nama penuh dan
  nama pendek kedua-duanya "MRY" (rekod: awalan + ID + sifar +
  `\x03MRY\x03MRY\x00`); "MRY" muncul kali ketiga pada offset
  424127 sebagai rujukan pelajaran (`\x03MRY\x00`).

### 14.5 ID 8-bait rawak — janaan Mod B TIDAK deterministik (sifat v1.2)

- Nama baharu (tiada dalam jadual ID SK SELAMA) dapat ID 8-bait
  **rawak** setiap kali `arcBinaSpl` dipanggil (`arcIdHexUntuk`).
  Dua janaan Jitra dengan cap masa SAMA menghasilkan `main.spl`
  yang **berbeza SHA** (diukur: 1,428 bait berbeza, semuanya dalam
  slot ID — jumlah slot ID = (81+42+34+35)×8 = 1,536 bait).
- Maka **perbandingan bait demi bait TIDAK sah untuk Mod B** — ujian
  yang betul ialah perbandingan STRUKTUR: sama panjang, sama kepala/
  tarikh/kira guru/nama jadual/grid, selepas slot ID disifarkan
  (pembantu ujian `samaStrukturSpl` + `bukaSplPenuh` dalam
  `ujian-arc4.cjs`). Perbandingan bait demi bait kekal sah untuk
  Mod A SK SELAMA (semua nama dalam jadual ID — deterministik).
- Ini BUKAN pepijat baharu v1.2.1 — sifat Mod B sejak v1.2. Fail
  Jitra yang diserahkan (SHA 138f6a09…) adalah satu janaan tetap;
  janaan semula akan berbeza bait tetapi sama struktur.
- **Mod B pertama yang terbukti berfungsi dalam aSc:** fail PK HEM
  terkini (19 guru, Mod B, disahkan Naim 7/12/2026 — dialog aSc
  "substitution is set for school year … 7/12/2026 … 6/12/2027").
  Fail Jitra ini Mod B juga (grid 0 + int32[2]=6 + ID rawak) tetapi
  **BELUM diuji dalam aSc** — Naim mesti uji dalam aSc Substitution.


## 15. v1.2.2 — Laporan Ralat / Diagnostik

### 15.1 Tujuan

Bila app jumpa fail `.roz` pelik dan gagal, mesej ralat sebaris tidak
cukup untuk AI membaiki parser — AI perlu tahu label mentah, kiraan
penanda dan langkah yang gagal. v1.2.2 tambah ciri Laporan Ralat:
setiap laluan gagal paparkan laporan teks penuh yang boleh disalin
atau dimuat turun sebagai `.txt`, supaya pengguna hanya perlu serah
fail app + laporan itu kepada AI.

### 15.2 `arcBinaLaporanRalat` (tulen, segerak)

- Tandatangan: `arcBinaLaporanRalat({namaFail, rozBait, splBait, langkah, fungsi, ralat, dataSepara})` → teks laporan (Bahasa Melayu Malaysia).
- Didedah di `window.ARC1` sebagai `binaLaporanRalat` (bersama
  `petunjukRalat`, `laporanRalatHtml`, `tunjukRalatDenganLaporan`,
  `versiApp`, `cacheApp`).
- **Segerak** — `arcSha256Hex` dalam app ialah SHA-256 JS tulen (bukan
  `crypto.subtle` async), jadi tiada `await` diperlukan di pemanggil.
- Kandungan laporan:
  - Versi app (`v1.2.2`) + nama cache PWA (`arc-relief-v1-2-2`);
    tarikh/masa laporan (waktu tempatan peranti).
  - Nama fail, saiz bait, SHA-256 fail (`.roz` dan/atau `main.spl`).
  - Langkah yang gagal (cth "hurai .roz", "jana main.spl + .rox dari
    .roz", "tampal tarikh pada main.spl", "jana ZIP", "Portal: Jana
    admin") + nama fungsi berkenaan.
  - Mesej ralat PENUH (bukan ringkasan).
  - Nilai mentah: label tahun `#1167` (offset, bait panjang, teks
    mentah — cth `"2026/2027"`, `"20XX"`) dan nama sekolah `#1166`
    jika dapat dibaca (dilindungi had hujung fail).
  - Kiraan penanda yang diimbas: `#1167`, `#1166`, `GURU;`,
    `GURU <TEKS>;` (kira + 3 contoh TEKS pertama — disahkan empirik:
    SK SELAMA 0, Jitra 81 `"SMKJ"`, Jun 0; kepala rekod
    `01 00 00 00` selepas `;` disemak sebagai pengesahan tambahan),
    `#3375`, `#3956`, `3|`, `KELAS;`, ` - KELAS;`, `CLASSTT`.
  - Kiraan hurai jika ada (`dataSepara`: guru/subjek/kelas/bilik,
    sekolah, tahun, nama pendek).
  - "Petunjuk automatik" (`arcPetunjukRalat`): fail terlalu kecil;
    tiada `#1166`/`#1167` (bukan `.roz`); label tahun bukan format
    4 digit/sesi; tiada penanda guru; tiada penanda kelas/subjek;
    0 guru (dengan rujukan keputusan aSc 7/12/2026); kepala
    `main.spl` bukan 149/365; tarikh 1/1/1993 (templat kosong).
- **Privasi:** laporan TIDAK mengandungi kandungan bait fail, kata
  laluan atau data peribadi — hanya nama fail, saiz, SHA-256, kiraan
  penanda dan nilai label. Pembersihan teks (`arcTeksSelamat`) hanya
  buang aksara kawalan / baris baharu; tanda baca Unicode (cth “ ”)
  dikekalkan supaya mesej ralat penuh kekal sama seperti dipaparkan.
- Jika ralat berlaku SEBELUM fail sempat dibaca, laporan tetap
  dibina dengan medan "Fail: tiada".

### 15.3 UI — `<details>` + dua butang

- `arcTunjukRalatDenganLaporan(el, mesej, konteks)` — papar mesej
  ralat seperti biasa (kelas `ralat`), DAN di bawahnya
  `arcLaporanRalatHtml(laporan)`: `<details class="laporan-ralat">`
  dengan `<summary>Lihat Laporan Ralat</summary>`, laporan dalam
  `<pre>` (maksimum tinggi 320px, boleh skrol), dan dua butang:
  `📋 Salin Laporan` (`navigator.clipboard.writeText` dengan
  sandaran `textarea` + `execCommand("copy")` untuk pelayar lama)
  dan `⬇ Muat Turun Laporan (.txt)` (Blob melalui `arcMuatTurun`,
  nama `Laporan-Ralat-Relief-YYYYMMDD-HHMMSS.txt`).
- Butang dikendalikan oleh SATU pendengar klik terwakil
  (`document.addEventListener("click", …)`) yang membaca teks dari
  `<pre>` adik-beradik butang itu — jadi butang kekal berfungsi
  walaupun laporan panjang dan walaupun laporan disuntik kemudian.
  Teks laporan diloloskan HTML (`arcLoloskHtml`) sebelum dimasukkan
  ke dalam `<pre>`.
- Semua laluan gagal disambung (tiada laluan gagal senyap):
  - Aliran utama: pilih fail rosak (`arcHuraiRoz` / `arcSemakAdaGuru`
    0 guru), klik Jana (`arcJanaDariRoz`, termasuk "tiada fail"),
    klik Muat Turun ZIP (`arcBinaZip`).
  - Laluan tampal-tarikh: pilih `main.spl` rosak (`arcSahkanSpl`),
    pilih `.roz` rosak (`arcBacaInfoRoz`), templat SK SELAMA untuk
    sekolah lain / SHA templat tidak sepadan, klik Tampal
    (`arcTampalTarikhSpl`), klik Muat Turun (`arcBinaZip`).
  - Portal: hantar tanpa medan / hurai gagal / backend gagal hantar;
    Jana admin — pilih permohonan (`arcJanaDariRoz`), hurai gagal,
    0 guru, dan ralat bina (mesej asal pembina disimpan dalam
    `ralatBina` dan ditambah ke laporan walaupun sandaran
    tampal-tarikh juga gagal).
- Ciri ini hanya MENAMBAH laporan — logik penjanaan tidak diubah
  (Mod A/B, sekat 0 guru, tolak 1993, label sesi, penanda
  `GURU/KELAS <PENDIK>;` kekal seperti v1.2.1).

### 15.4 Ujian — `_test/ujian-arc5.cjs` (49/49, DUA kali)

- §1 label tahun rosak `"20XX"` (salinan `.roz` diubah dalam ujian
  sahaja — fail asal tidak disentuh): label mentah + petunjuk tahun
  + SHA betul + kiraan penanda betul (18/25/17).
- §2 fail bukan `.roz` (100 bait sifar): semua kiraan 0 + petunjuk
  "BUKAN fail .roz" + "terlalu kecil".
- §3 Jun 0 guru: ralat `TIADA_GURU` + kira guru 0 + petunjuk 0 guru.
- §4 SHA-256 dibanding `crypto` Node (SK SELAMA + Jitra); Jitra
  `GURU <TEKS>;` = 81 contoh `"SMKJ"`, label sesi `"2026/2027"`.
- §5 laporan `main.spl` (sifar 100 bait + 10 bait + fail SK sah).
- §6 laporan "fail: tiada".
- §7 DOM: cetus ralat melalui UI aliran utama (fail rosak) —
  `<details>` + kedua-dua butang wujud; butang salin panggil
  `clipboard` (mock); butang muat turun panggil `createObjectURL`
  (mock) dan kandungan blob = laporan; klik Jana tanpa fail →
  laporan "fail: tiada".
- §8 spot-check regresi: SK SELAMA 1/12/2026 SAMA BAIK ff42;
  Jun masih disekat; Jitra 81/42/34/35; tiada ralat jsdom.
- Regresi penuh: `_test/ujian-arc3.cjs` **126/126** dan
  `_test/ujian-arc4.cjs` **82/82** kekal lulus seperti yang dihantar
  (DIR asal mereka). Nota: dua jangkaan lama dalam arc3/arc4 adalah
  khusus versi — ujian corak sumber `j+3, 40)` dalam arc3 sudah lapuk
  sejak v1.2.1 (kod kini `j+2, 40`, "3|" hanya 2 bait) dan dua ujian
  rentetan versi dalam arc4 jangka v1.2.1 — apabila salinan kedua-dua
  fail ujian itu dihalakan ke kod v1.2.2 dan jangkaan lapuk itu
  dibetulkan, kedua-duanya juga lulus 126/126 dan 82/82 terhadap kod
  v1.2.2; semua ujian TINGKAH LAKU lulus tanpa sebarang perubahan.

## 16. v1.3 — Pasang Senyap + Penjana Universal

### 16.1 Tujuan

- (1) Selepas tekan Jana, fail relief ditulis TERUS ke folder aSc
  (`C:\TimeTables\supl`) tanpa muat turun ZIP — "silent install".
- (2) Pengguna tidak perlu nampak/tahu nama fail yang dijana.
- (3) App penjana universal/profesional — input wajib kekal fail
  `.roz` sekolah masing-masing sahaja. Logik penjanaan (Mod A/B,
  sekat 0 guru, tolak 1993, label sesi, penanda `GURU/KELAS
  <PENDIK>;`) TIDAK berubah.

### 16.2 Had platform (jujur — ditulis dalam BACA-SAYA dan UI)

Pelayar TIDAK benarkan laman web tulis ke sebarang folder tempatan
tanpa kebenaran — "senyap 100% dari mula" TIDAK MUNGKIN. Penyelesaian:
File System Access API (`showDirectoryPicker`, Chrome/Edge sahaja,
konteks selamat https — GitHub Pages OK). Pengguna pilih folder
SEKALI sahaja melalui pemilih folder pelayar; handle folder disimpan
dalam IndexedDB; selepas itu setiap Jana tulis terus tanpa dialog.
Safari/Firefox tiada API ini → pilihan senyap dikunci, jatuh-balik
ke ZIP dengan nota "Pelayar ini tidak sokong pasang senyap (guna
Chrome/Edge) — fail diberi sebagai ZIP."

### 16.3 Fungsi baharu (`arc*`, didedah di `window.ARC1`)

- `arcSokongPasangSenyap()` — `typeof window.showDirectoryPicker
  === "function"`.
- `arcFolderSimpan(handle)` / `arcFolderBaca()` — handle disimpan
  dalam IndexedDB yang SAMA seperti templat sekolah (`arcTemplatIDB`,
  pangkalan `arc-relief-v11`, stor `templat`) di bawah kod khas
  `__FOLDER_SUPL__` (`{kod, handle, nama, tarikh}` — handle boleh
  structured-clone), + salinan memori `arcFolderHandle` (supaya
  fungsi kekal boleh diuji tanpa IndexedDB; jika IndexedDB tiada,
  handle kekal dalam memori sesi itu sahaja). Tiada kenaikan versi
  pangkalan diperlukan (stor sedia ada diguna semula).
- `arcPilihFolderRelief()` — `showDirectoryPicker({mode:"readwrite",
  id:"arc-supl"})`; batal → ralat `arcKod="PERLU_FOLDER"`.
- `arcNamaSandaran(namaFail, tarikh)` —
  `namaFail + ".sandaran-YYYYMMDD-HHMMSS"` (cth
  `main.spl.sandaran-20261207-103000`).
- `arcSandarkanFailFolder(handleFolder, nama, tarikh)` — jika fail
  lama wujud (`getFileHandle` tanpa `create`; `NotFoundError` =
  tiada fail lama), baca bait lama, tulis ke nama sandaran, sahkan
  saiz sandaran; sebarang gagal → `SANDARAN_GAGAL`, penulisan
  dibatalkan sebelum fail lama disentuh.
- `arcTulisFailKeFolder(handleFolder, nama, data, tarikh)` —
  sandar dahulu, kemudian `getFileHandle(nama, {create:true})` +
  `createWritable` + `write` + `close`; sahkan semula saiz dan SHA-256
  bait yang dibaca balik; tidak sepadan → `TULIS_GAGAL`.
- `arcPasangSenyap(hasil, pilihan)` — `hasil` dari `arcJanaDariRoz`
  (semua semakan bukti dalaman MESTI lulus dahulu — Mod A vs ff42,
  struktur, ekor — dan SEKAT bila gagal); ambil handle (pilihan /
  tersimpan) → `requestPermission({mode:"readwrite"})` (tiada
  kaedah = dianggap dibenar, untuk handle olok-olok) → tulis
  `main.spl` dahulu, kemudian `.rox` (nama tepat dari hasil).
  Pulangkan `{mod:"senyap", folder, sandaranSpl, sandaranRox,
  saizSpl, saizRox, shaSpl, shaRox}`. Kod ralat: `PERLU_FOLDER`,
  `KEBENARAN_DITOLAK`, `SANDARAN_GAGAL`, `TULIS_GAGAL`
  (masing-masing dengan `arcLangkah="tulis ke folder Relief"`).
- `arcKejayaanSenyapHtml(hasil, pasang, tarikhMula, tarikhAkhir)` —
  panel kejayaan mod senyap: "Relief siap!" + nama sekolah + Tarikh
  Mula/Akhir SAHAJA. Tiada nama fail, tiada ZIP, tiada senarai fail.
- `arcModHasilDipilih()` — baca radio `arcModHasil` (`senyap`/`zip`).

### 16.4 Aliran UI (Tab 1 — 3 langkah)

1. **Langkah 1 — Fail .roz sekolah anda.** 2. **Langkah 2 —
   Tarikh Mula Relief + Folder Relief & Cara Hasil** (segmented
   control radio: "Pasang Senyap ke folder aSc" lalai bila API
   disokong, "Muat Turun ZIP"; butang "Tetapkan Folder Relief" +
   paparan nama folder + "Tukar Folder"). 3. **Langkah 3 — Jana**
   (label butang ikut mod: "Jana — Pasang ke Folder aSc" /
   "Jana & Muat Turun ZIP").

- Mod senyap: jika folder belum ditetapkan semasa Jana ditekan,
  pemilih folder dibuka dahulu (satu klik itu), kemudian Jana
  diteruskan. Berjaya → panel senyap (§16.3), butang Muat Turun ZIP
  disembunyikan, panel bukti kekal kosong, tiada ZIP dimuat turun.
- Kebenaran ditolak (`KEBENARAN_DITOLAK`) atau folder belum
  ditetapkan / pemilih dibatalkan (`PERLU_FOLDER`) → **jatuh-balik
  ZIP**: ZIP dimuat turun, panel bukti teknikal ditunjuk, status
  beritahu sebabnya.
- Kegagalan tulis lain (`SANDARAN_GAGAL` / `TULIS_GAGAL`) → ralat
  + Laporan Ralat (langkah "tulis ke folder Relief"), TIADA ZIP,
  fail lama selamat.
- Mod ZIP: aliran lama penuh (panel bukti + butang Muat Turun ZIP).

### 16.5 Universal / Portal / Laporan Ralat

- Teks UI aliran utama dijadikan umum ("sekolah anda", "fail
  relief", "fail rujukan yang disahkan"); tiada lagi "SK SELAMA"
  dalam Tab 1. Label bukti Mod A kini "Mod A — disahkan".
  Logik Mod A (set guru 18 rujukan → sasaran ff42) KEKAL dan
  tidak didedah di UI utama. Laluan kedua dilabel jelas
  "Templat contoh (SK SELAMA)" (butang + nota + mesej berjaya);
  sekolah lain mesti muat naik `main.spl` sendiri (semakan nama
  sekolah dikekalkan).
- Portal TIDAK diubah (guru hantar `.roz`, admin Jana, guru muat
  turun ZIP) — Pasang Senyap hanya untuk aliran utama tempatan
  (PC yang ada aSc). Teks admin Portal ("Mod jangkaan: A
  (SK SELAMA, disahkan)") dikekalkan kerana ujian arc4
  bergantung padanya dan ia tepat untuk konteks admin.
- Laporan Ralat v1.2.2 dikekalkan untuk semua kegagalan, dengan
  petunjuk baharu: bila `langkah` mengandungi "tulis ke folder
  Relief" atau mesej menyebut "Folder Relief", petunjuk beri
  semakan kebenaran / folder dipindah / pelayar tidak sokong +
  sandaran "tukar mod hasil ke Muat Turun ZIP"; bila kebenaran
  ditolak, petunjuk kedua terangkan jatuh-balik ZIP.

### 16.6 Ujian — `_test/ujian-arc6.cjs` (87/87, DUA kali)

Mock: `showDirectoryPicker` + handle folder dalam memori
(`MockDirHandle`/`MockFileHandle`/`MockDirRosak`) + `fetch`/
`clipboard`/`createObjectURL` seperti arc5.

- §0 muat + versi (v1.3 / `arc-relief-v1-3`), Code.gs sama bait
  v1.2.2, baris 5 WEB_APP_URL, fungsi v1.3 dieksport, 6 zip lama
  tidak berubah (v1.0/v1.1/v1.2/v1.2.1/v1.2.2/v4.13).
- §1 UI folder + mod hasil + teks umum (tiada "SK SELAMA" dalam
  `#tabRoz`) + label templat contoh.
- §2 (a) Pasang senyap UI: pemilih dipanggil tepat 1 kali
  (`{mode:"readwrite", id:"arc-supl"}`), kedua-dua fail ditulis
  dengan bait BETUL (`main.spl` sama bait janaan jangkaan cap
  sama — cap diekstrak dari nama `.rox` dalam `main.spl` yang
  ditulis; `.rox` sama bait `.roz`), panel kejayaan tiada
  "main.spl"/".rox" tetapi ada sekolah + 1/12/2026 + 30/11/2027,
  panel bukti kosong, butang ZIP disembunyikan, tiada ZIP.
- §3 (b) Sandaran: `main.spl` lama disandar (UI, nama bercap
  masa, kandungan lama tepat) + kedua-dua fail disandar
  (terus, cap tetap 1796574773, tarikh sandaran
  `20261207-103000`, SHA dilaporkan).
- §4 (c) Kebenaran ditolak → jatuh-balik ZIP (bukti Mod A +
  sebab "ditolak" + 1 blob ZIP sah + butang ZIP aktif).
- §5 (d) API tiada → senyap dikunci + ZIP jalan seperti biasa.
- §6 Folder belum ditetapkan: pemilih dibuka semasa Jana,
  Jana kedua tidak panggil pemilih lagi (diingati); pemilih
  dibatalkan → jatuh-balik ZIP.
- §7 Tulis gagal → `TULIS_GAGAL` + Laporan Ralat (langkah
  "tulis ke folder Relief" + petunjuk Folder Relief + ZIP);
  UI tunjuk "Pasang Senyap GAGAL" + `<details>`, tiada ZIP,
  fail lama selamat.
- §8 Format nama sandaran. §9 Mod ZIP masih tunjuk bukti
  teknikal + muat turun ZIP. §10 spot-check regresi: SK SELAMA
  1/12/2026 sama bait ff42, Jitra 81/42/34/35, Jun masih
  disekat. §11 Portal tidak diubah.
- Satu kegagalan awal ujian (bukan kod app): ujian cari
  "Templat" huruf besar sedangkan teks butang "Guna templat…"
  (t kecil) — dibetulkan dalam ujian, 87/87 selepas itu.
- Regresi penuh: salinan `_test/ujian-arc3-v13.cjs` **126/126**,
  `ujian-arc4-v13.cjs` **82/82**, `ujian-arc5-v13.cjs`
  **49/49** — masing-masing DUA kali, dihalakan ke kod v1.3.
  Jangkaan lapuk versi yang dibetulkan dalam salinan itu:
  arc3 corak sumber `j+3, 40)` → `j+2` (sudah `j+2` sejak
  v1.2.1 — "3|" hanya 2 bait) + cache `arc-relief-v1-3` +
  Code.gs vs v1.1 kekal 2 baris; arc4 tajuk/cache v1.3 +
  Code.gs vs v1.2.2; arc5 versi/cache v1.3. Semua ujian
  TINGKAH LAKU lulus tanpa perubahan. Ujian asal dalam folder
  v1.2.2 (DIR lama) juga masih 126/126, 82/82, 49/49 —
  folder v1.2.2 tidak disentuh.
- `node --check` lulus semua blok `<script>` + sw.js + Code.gs
  (Code.gs disemak sebagai salinan `.js` — `node --check`
  tidak terima sambungan `.gs`).

---

## §17 — v2.0 "Komersial" (7/12/2026)

### 17.1 Model perniagaan (permintaan Naim 7/12/2026 20:34 MYT)

- PEMBELI (pengguna biasa): hanya (1) muat naik fail `.roz` sekolah masing-masing, (2) masukkan kod sekolah, (3) hantar slip pembayaran. Paparan MESTI sangat minimalis — tiada jargon, tiada nama fail teknikal.
- MASTER ADMIN (Naim): lihat pembelian, semak slip, tekan butang Jana. Paparan admin gaya "hacker" (gelap, terminal, monospace) lengkap dengan laporan ralat untuk mudah kemaskini app.
- PEMBELI ambil hasil: buka semula link, masukkan kod sekolah → fail relief muncul sebagai ZIP (dan butang "Pasang ke aSc" senyap — v1.3 `arcPasangSenyap`).
- Logik penjanaan TIDAK berubah dari v1.3 (Mod A ff42, Mod B, sekat 0 guru, tolak 1993, label sesi, penanda `GURU/KELAS <PENDIK>;`, Pasang Senyap, Laporan Ralat v1.2.2). v2.0 hanya rombak ALIRAN + UI + backend komersial.

### 17.2 Dua wajah (index.html)

- WAJAH PEMBELI (`#wajahPembeli`, lalai): tajuk ringkas + 3 langkah besar (`#failRozBeli`, `#kodBeli`, `#failSlipBeli` + `#btnHantarBeli`, status `#statusBeli`, info sekolah `#infoSekolahBeli`). Maklumat bayaran dari pemalar `ARC_BAYARAN = {harga:"", bank:"", noAkaun:"", namaAkaun:""}` di bahagian atas index.html — MASIH KOSONG (Naim belum beri butiran); jika kosong, papar "Hubungi admin untuk maklumat bayaran." Bahagian "Ambil Fail Saya" (`#kodAmbil`, `#btnCariAmbil`, `#statusAmbil`, `#senaraiAmbil`): status "Dalam proses — admin sedang semak bayaran anda" / "Siap — [Pasang ke aSc] [Muat Turun ZIP]" / "Tiada rekod untuk kod ini". "Pasang ke aSc" guna `arcPasangSenyap` v1.3 (Chrome/Edge; jika tidak disokong → ZIP). JANGAN papar nama fail yang dijana dalam wajah pembeli — disahkan ujian (§17.6: tiada "main.spl"/".rox"/"Mod A"/"ff42" dalam teks `#wajahPembeli`). Pautan kecil "Master Admin" (`#linkAdmin`) di kaki halaman.
- WAJAH ADMIN (`#wajahAdmin`, gaya hacker): log masuk PIN (`#adminLogin2`, `#pinAdmin2`, `#btnLoginAdmin2`, `#statusAdmin2`); dashboard `#adminDash` — butang `#btnMuatSenarai2` / `#btnTukarPin2` / `#btnLogoutAdmin2`, `#statAdmin`, `#amaranPinAdmin`, jadual `.jadual-admin` tbody `#badanJadual` (Tarikh/Kod/Sekolah/Fail .roz/Status/Slip/Tindakan; butang "Lihat Slip" `[data-slip]`, "Jana", "Padam" setiap baris); kotak slip `#kotakSlip` / `#slipPratonton` / `#slipNamaFail` / `#btnTutupSlip` (pratonton `<img>` untuk imej, `<iframe>` untuk PDF); kotak Jana `#janaBox2` / `#janaInfo2` / `#janaTemplatInfo2` / `#tarikhMulaAdmin2` / `#tarikhAkhirAdmin2` / `#btnJanaAdmin2` / `#statusJanaAdmin2` (Jana = Tarikh Mula lalai hari ini + `arcJanaDariRoz` + `uploadHasil` → status "Siap"; jika gagal, Laporan Ralat v1.2.2 penuh + butang Salin). Seksyen "Laporan & Sistem" (`#infoSistem`, `#laporanTerakhir`): versi app v2.0, cache `arc-relief-v2-0`, URL backend, status ping, kiraan rekod (Baru/Siap), laporan ralat terakhir. Seksyen "Alatan Admin": aliran tempatan v1.3 (`#tabRoz` Jana Tempatan + `#tabTerus` Tampal Tarikh) dipindah ke dalam wajah admin melalui tab dalaman `#tabBtnRoz2` / `#tabBtnTerus2` — bukan lagi tab utama awam.
- PORTAL LAMA DIGANTIKAN: `tabBtnPortal` / `tabPortal` / `kodSekolah` / `namaPendekGuru` / `failRozPortal` / `btnHantar` / `senaraiSaya` / `cariKod` / `pinAdmin` / `adminLogin` / `adminPanel` / `senaraiAdmin` / `btnJanaAdmin` / `tarikhMulaAdmin` / `janaBox` / `janaInfo` / `janaTemplatInfo` TIADA lagi dalam index.html v2.0 (disahkan grep — hanya bentuk baharu `*2` wujud, cth `pinAdmin2`, `btnJanaAdmin2`). Fungsi Portal lama (`arcLukisSenarai` / `arcBukaJanaAdmin` / `arcMuatSenaraiAdmin` / `arcPasangTabPortal`) diganti dengan fungsi baharu `arcTunjukWajah` / `arcLukisSenaraiPembeli` / `arcAmbilPasang` / `arcPasangPembeli` / `arcLukisJadualAdmin` / `arcLihatSlip` / `arcBukaJanaAdmin2` / `arcMuatSenaraiAdmin2` / `arcKemasInfoSistem` / `arcPasangAdmin` (serpihan sumber dalam `_audit/v20_js_admin.txt`, `_audit/v20_badan_pembeli.html`, `_audit/v20_badan_admin.html`; pemasangan oleh `_audit/patch_v20.py`).
- CSS hacker: `.jadual-admin` (kepala hijau gelap, baris berselang, hover), `#wajahAdmin .log` (latar hitam, teks hijau monospace), `.amaran` (kuning/merah gelap).
- Nota pelaksanaan: `arcKemasInfoSistem` tulis bahagian statik (versi/cache/backend/rekod/mod) SERTA-MERTA, kemudian kemas kini baris ping bila respons tiba — supaya admin tidak nampak placeholder lama sementara menunggu ping (~200ms dalam demo).

### 17.3 Backend Code.gs v2.0 (WAJIB deploy semula — New version, URL kekal)

- Tab baharu `"admin key"` (nama tepat, termasuk ruang): `setup()` cipta tab + isi A1 = `"202020"` (seed) dan B1 = label "PIN Master Admin — tukar nilai A1 sahaja". `pinDariSheet()` baca A1 (trim, banding sebagai teks); jika tab tiada, cipta + seed; jika bacaan gagal atas sebab lain, jatuh-balik kepada `PIN_LALAI = "202020"` dan sertakan bendera `pinAmaran` dalam respons (`ping`, `listAll`) supaya admin nampak. Semua semakan PIN kekal server-side.
- `tukarPin` kini tukar nilai A1 tab "admin key" (sahkan PIN lama lawan nilai sheet dahulu) — bukan lagi pemalar/ScriptProperties.
- Tab `_PERMOHONAN_V1` dikekalkan; TAMBAH lajur baharu di hujung: `SLIP_ID`, `SLIP_NAMA` (lajur sedia ada tidak berubah susunan; `barisKeRekod` pad baris lama yang pendek dengan `""`).
- `submit` terima `{kod, namaPendek, namaFail, rozB64, slipB64, slipNama, slipMime}` — slip WAJIB (tolak jika tiada: "Slip pembayaran diperlukan"). Slip disahkan: mime `image/jpeg|image/png|image/gif|image/webp|application/pdf` sahaja, maks 5 MB (`HAD_SLIP_BAIT`); `.roz` kekal maks 10 MB. Slip disimpan sebagai fail Drive dalam subfolder `"Slip-Bayaran"` di dalam folder Drive sedia ada (cipta jika tiada), TANPA perkongsian awam (privat — hanya Code.gs boleh baca). Simpan file ID + nama dalam Sheet. Status awal `"Baru"`.
- `listAll` (PIN) pulangkan senarai seperti sedia ada + `slipNama` + `adaSlip` (boolean) + `status` + `pinAmaran`.
- `getSlip` (PIN + id, baharu) pulangkan `{ok, slipB64, slipNama, slipMime}` untuk pratonton admin sahaja (PIN wajib).
- `getRoz` / `uploadHasil` / `ambilHasil` / `deleteSubmission` kekal seperti sedia ada (`deleteSubmission` turut padam fail slip). `ping` kekal + `versi: "v2.0"` + `pinAmaran`.
- Semua ralat dalam bentuk `{ok:false, ralat:"..."}` seperti sedia ada.
- Demo backend dalam halaman (`arcDemoBackend`, bila `WEB_APP_URL = ""`) meniru kontrak ini: pemboleh ubah `arcDemoPinSemasa` (tiruan tab "admin key", lalai `"202020"`, dibaca melalui `ARC1.demoPinBaca()`); `submit` tanpa slip ditolak; slip disahkan mime + 5 MB; `listAll`/`listSaya` pulangkan `slipNama`/`adaSlip`; aksi `getSlip` baharu; `tukarPin` tukar PIN demo; `ping` pulangkan `versi: "v2.0"`. Laporan ralat terakhir disimpan dalam `arcLaporanTerakhirTeks` dan dipaparkan dalam `#laporanTerakhir`.

### 17.4 Fail yang berubah (vs v1.3)

- `index.html`: 2129 → 2386 baris (patch `_audit/patch_v20.py` — penggantian berasaskan penanda dengan kiraan tepat, gagal kuat jika penanda tidak dijumpai tepat sekali); versi `ARC_VERSI="2.0"`, cache `ARC_CACHE="arc-relief-v2-0"`, pemalar baharu `ARC_BAYARAN`; tajuk "Penukar Relief aSc v2.0 — Komersial"; baris 5 URL Web App TIDAK berubah.
- `Code.gs`: tulis semula penuh (v2.0) — lihat §17.3. **WAJIB deploy semula** (New version, URL kekal).
- `sw.js`: cache `arc-relief-v2-0` sahaja yang berubah (+ komen versi).
- `manifest.json`, `ikon.svg`: tidak berubah dari v1.3.
- `_audit/`: `patch_v20.py` (pemasang), `v20_js_admin.txt` (blok JS admin baharu), `v20_badan_pembeli.html` + `v20_badan_admin.html` (serpihan wajah).

### 17.5 Ujian baharu — ujian-arc7.cjs (65/65, DUA kali)

`_test/ujian-arc7.cjs` (jsdom, Mod Demo — `WEB_APP_URL` dikosongkan, mock `showDirectoryPicker` + folder dalam memori + clipboard + `createObjectURL`): §0 muat + versi + cache + `ARC_BAYARAN` kosong + Code.gs v2.0 + zip lama tidak berubah; §1 PIN demo ("admin key": 202020 betul, salah ditolak, tukar PIN → nilai baharu berkuat kuasa, PIN lama ditolak); §2 submit tanpa slip ditolak, mime salah ditolak, slip >5MB ditolak, PNG + PDF diterima; §3 listAll 2 rekod + slipNama + adaSlip + status Baru, getSlip perlukan PIN, getSlip id tiada ditolak; §4 admin Jana DOM penuh (linkAdmin → login salah ditolak → login betul → jadual + Lihat Slip pratonton imej → Jana → Siap, backend status Siap); §5 pembeli ambil (kod salah → Tiada rekod; kod betul → Siap + Pasang ke aSc tulis `main.spl` + `.rox` ke folder olok-olok, pemilih dipanggil tepat 1 kali + Muat Turun ZIP); §6 wajah pembeli minimalis (tiada "main.spl"/".rox"/"Mod A"/"ff42"; 3 langkah; "Hubungi admin"; pautan Master Admin); §7 wajah admin (jadual pembelian, Laporan & Sistem, Alatan Admin, gaya hacker, Portal lama tiada); §8 pembeli hantar melalui DOM (roz + kod + slip → Dihantar + rujukan, admin nampak 1 Baru berslip, kodAmbil diisi automatik); §9 Jun ditolak ("tiada guru", tiada rekod); §10 spot-check regresi (SK SELAMA sama bait ff42, Jitra 81/42/34/35, Jun TIADA_GURU, tiada ralat jsdom). **65/65 lulus DUA kali.**

Dua pembaikan semasa ujian arc7 (bukan pepijat penjanaan):
- `arcKemasInfoSistem` ditulis semula supaya isi statik ditulis SERTA-MERTA dan baris ping dikemas kini kemudian (sebelum ini `textContent` hanya ditetapkan selepas `await ping`, ~200ms — ujian awal gagal kerana semak terlalu awal).
- Harness arc7: mock `HTMLAnchorElement.prototype.click` asal mematikan klik `#linkAdmin` (ia `<a>`) — dibetulkan supaya hanya pautan `download` disekat; ralat jsdom "Not implemented: Window's scrollTo()" ditapis (jsdom tidak laksana `scrollTo`; pelayar sebenar ada — bukan pepijat app).

### 17.6 Regresi -v20 (salinan dihalakan ke kod v2.0)

Salinan `-v20` (dari `-v13` v1.3) lulus **DUA kali setiap satu** (disahkan sendiri oleh penyelia selepas subagen regresi siap): `ujian-arc3-v20.cjs` **129/129**, `ujian-arc4-v20.cjs` **82/82**, `ujian-arc5-v20.cjs` **49/49**, `ujian-arc6-v20.cjs` **87/87**. `node --check` lulus keempat-empat fail. Folder v1.3 tidak disentuh; `index.html` / `Code.gs` / `sw.js` v2.0 tidak disentuh semasa kerja regresi.

Perubahan jangkaan dalam salinan `-v20`:
- DIR dihalakan ke folder v2.0; rujukan versi lama dibuang (arc3 `DIR11` v1.1, arc4 `DIR12` v1.2.2, arc6 `DIR122` v1.2.2).
- Versi: tajuk log + `versiApp`/`cacheApp` → `2.0` / `arc-relief-v2-0`; tajuk halaman → `Penukar Relief aSc (v2.0) — Komersial`; `sw.js` → `arc-relief-v2-0`.
- Ujian Code.gs arc3 §0 diganti: bukan lagi "hanya 2 baris berbeza dari v1.1" — Code.gs v2.0 tulis semula penuh, disemak melalui kandungan terus (`admin key` + `getSlip` + `SLIP_ID` + `SLIP_NAMA` + `Slip-Bayaran` + `HAD_SLIP_BAIT` + `versi: 'v2.0'`).
- Mock backend (arc3/arc4/arc5; arc6 guna stub `fetch` ping sahaja): `submit` tolak tanpa slip ("Slip pembayaran diperlukan"), sahkan mime (JPEG/PNG/GIF/WebP/PDF) dan had 5MB, simpan `slipB64`/`slipNama`/`slipMime`; `listAll`/`listSaya` pulangkan `slipNama` + `adaSlip`; aksi baharu `getSlip` (PIN wajib); `ping` pulangkan `versi: "v2.0"`; `tukarPin` benar-benar tukar PIN mock (PIN lama ditolak, PIN baharu diterima). Bonus: kesilapan taip salinan lama dalam arc5 (`listSaya` pulangkan `tarikh: r.kod`) dibetulkan ke `r.tarikh`.
- Ujian DOM Portal lama ditulis semula ke DOM komersial (tiada liputan dipadam — sasaran ditukar): arc3 §13 hantar Jun melalui wajah pembeli (failRozBeli + kodBeli + failSlipBeli PNG mini + btnHantarBeli) → ditolak "tiada guru", tiada rekod; 2026 → "Dihantar!". arc3 §14: rekod Jun lama dibuat terus melalui backend (dengan slip, kerana pembeli tidak lagi boleh hantar Jun); login admin (linkAdmin → pinAdmin2 → btnLoginAdmin2) → `#adminDash`; baris Jun dalam `#badanJadual`; butang "Jana" pada baris → `janaTemplatInfo2` sekat "tiada guru" + `btnJanaAdmin2` lumpuh; Jana paksa tetap ditolak; rekod kekal "Baru". arc3 §15: aliran penuh 2026 — Jana pada baris → info hurai "18 guru, Mod A" → `tarikhMulaAdmin2`=2026-12-07 → `btnJanaAdmin2` → "Siap"; `listSaya` Siap + 2026-12-07 → 2027-12-06; `ambilHasil` sama bait janaan semula + `.rox` sama bait seller + ZIP `unzip -t` sah; ujian PIN dilanjutkan dengan pusingan `tukarPin` mock (202020→135791→202020). arc3 §16: `demoBackend` submit kini dengan slip; semak `adaSlip` + `slipNama` dalam `listAll`. arc4 §7: hantar Jitra melalui wajah pembeli (dengan slip) → "Dihantar!"; admin Jana Jitra → info hurai "81 guru, Mod B" → Siap; `ambilHasil` sama struktur (ID rawak dikecuali), `.rox` sama bait `.roz`. arc6 §11 diganti sepenuhnya (3 ujian → 3 ujian): 17 ID Portal lama tiada sebagai `id="..."` (semak berlabuh kerana nama baharu berawalan sama wujud — `pinAdmin2`, `btnJanaAdmin2`); dua wajah wujud, pembeli lalai kelihatan + pautan Master Admin; Alatan Admin kekal (`tabRoz`/`tabTerus` + `tabBtnRoz2`/`tabBtnTerus2` + templat contoh SK SELAMA). Label "aliran utama (DOM)" pada ujian tabRoz (arc3 §8, arc4 §6, arc5 §7) ditukar ke "Alatan Admin tabRoz" kerana seksyen itu kini dalam wajah admin.
- Perangkap jsdom: `VirtualConsole` tapis mesej `Window's scrollTo()` sahaja (pola ujian-arc7) — `arcTunjukWajah()` panggil `scrollTo` semasa muat walaupun dalam `try/catch`.
- **arc3: 129/129 (bukan 126)** — +3 ujian baharu, semuanya liputan v2.0 yang tiada dalam v1.3: (a) §13 "pilih .roz 2026 → sekolah diterima"; (b) §14 "klik Master Admin → wajah admin kelihatan"; (c) §16 "Demo v2.0: submit tanpa slip DITOLAK". Tiada ujian dibuang. arc4 82/82, arc5 49/49, arc6 87/87 — kiraan kekal.
- Jangkaan teras penjanaan tidak diubah dan semua lulus: ff42 sama bait (Mod A), Jitra 81/42/34/35, Jun disekat (`TIADA_GURU`), 1993 ditolak, tampal-tarikh tepat 1 bait @20.

### 17.7 Caveat jujur v2.0

- `ARC_BAYARAN` masih kosong — Naim belum beri harga/bank/no akaun/nama akaun. Jangan hebahkan app sebelum isi (atau maklumkan pembeli hubungi admin dahulu).
- Slip disimpan privat dalam Drive — jangan kongsi folder "Slip-Bayaran" secara awam.
- Jangan dakwa v2.0 live di GitHub Pages selagi Naim belum upload (index.html + sw.js + manifest.json + ikon.svg) DAN deploy semula Code.gs v2.0 (New version, URL kekal).
- Soalan terbuka lama kekal: maksud nilai grid 6 + int32[2] (34 vs 6 vs 289); peraturan 3 guru tanpa sel 6; Mod B belum diuji dalam aSc untuk semua sekolah (PK HEM + Jitra sudah disahkan 7/12/2026).

---

## §18 — v2.0.1 + v2.0.2 (8/12/2026)

### 18.1 v2.0.1 — "URL Backend Baharu"

- Naim deploy Code.gs v2.0 sebagai deployment BAHARU (bukan New version) — URL baharu `https://script.google.com/macros/s/AKfycbwxlOftwv0LEpYh3dVtzD8w2bNDSrrrg5e73ytdnO2PBAUPmQ7vWyVk_YFW_jWhF5NM/exec` disahkan live v2.0 (doGet "Penukar Relief aSc v2.0"; listAll 202020 diterima, pinAmaran kosong; PIN salah ditolak). URL lama kekal backend v4.4 — jangan guna lagi.
- Perubahan: index.html baris 5 guna URL baharu; sw.js + ARC_CACHE jadi `arc-relief-v2-0-1`. Tiada perubahan fungsi. Ujian arc7 65/65 kekal.

### 18.2 v2.0.2 — "Baiki Log Masuk Admin: CORS + Ralat Senyap"

- Gejala: selepas v2.0.1 live + backend baharu sah terima PIN, klik Log Masuk Master Admin masih gagal SENYAP dalam pelayar Naim (ujian pelayar live 8/12/2026: klik 3 kali — tiada dashboard, tiada mesej ralat).
- Punca sebenar: sejak v1.0, `arcPanggilBackend` guna Content-Type `application/json` — cetuskan preflight CORS (OPTIONS) yang Apps Script tolak, jadi `fetch()` throw dalam pelayar sebenar; pengendali Log Masuk tiada try/catch. App lama v4.13 guna `text/plain` (betul). Ujian jsdom tidak tangkap pepijat ini sebab ia jalan Mod Demo + mock backend.
- Baiki (satu fungsi sahaja): `arcPanggilBackend` kini guna Content-Type `text/plain` DAN tidak pernah reject — semua kegagalan (fetch throw, respons bukan JSON) dipulangkan sebagai `{ok:false, ralat:"Tidak dapat hubungi backend: ..."}` supaya UI sentiasa tunjuk sebab. Backend Code.gs sama bait v2.0.1. Cache sw.js + ARC_CACHE jadi `arc-relief-v2-0-2`.
- Pengesahan: `_test/ujian-arc8.cjs` baharu **21/21 lulus DUA kali** (header text/plain, fetch gagal/bukan-JSON jadi {ok:false}, log masuk gagal tunjuk ralat, log masuk OK buka dashboard, PIN salah tunjuk "PIN salah.", Mod Demo tidak terjejas). Regresi salinan arc7-v202 **65/65 lulus DUA kali**. `node --check` lulus semua blok `<script>` + sw.js + Code.gs.

---

## §19 — v2.1 "UI 3D Gempak" (8/12/2026)

### 19.1 Skop: ROMBAKAN REKA BENTUK SAHAJA — logik/fungsi TIDAK berubah

- v2.1 disalin bersih dari v2.0.2 (folder v2.0.2 TIDAK disentuh). Satu folder v2.1 yang sedia wujud sebelum kerja ini DIBUANG kerana ia salah: tema "HACKER" gelap penuh pada wajah pembeli, URL backend berbeza, dan baiki CORS v2.0.2 diterbalikkan (`application/json` + reject) — ketiga-tiganya bercanggah dengan spesifikasi v2.1. Kerja ini bina semula dari salinan v2.0.2.
- BOLEH ubah (sahaja yang berubah): keseluruhan blok `<style>` dalam index.html, 3 pautan Google Fonts dalam `<head>`, `theme-color` meta + manifest, dan rentetan versi paparan.
- TIDAK berubah (disahkan diff + ujian): semua 87 id elemen sama; struktur DOM di luar `<style>`/`<script>` hanya berbeza pada theme-color, tajuk, 3 pautan fon, dan versi header/footer; blok `<script>` hanya 4 baris berubah — `ARC_VERSI "2.0"→"2.1"`, `ARC_CACHE "arc-relief-v2-0-2"→"arc-relief-v2-1"`, ping demo `versi:"v2.0"→"v2.1"`, lencana `"Dalam talian — Komersial v2.0"→"v2.1"`; `WEB_APP_URL` baris 5 kekal URL baharu; `arcPanggilBackend` kekal `text/plain` + tidak pernah reject; Code.gs sama bait v2.0.2 (disahkan SHA — backend tidak disentuh, JANGAN deploy semula).
- Pemasangan oleh `_audit/patch_v21.py` (ganti blok `<style>` penuh dengan `_audit/v21_style.css` + penggantian tepat-sekali yang gagal kuat jika penanda tidak dijumpai tepat sekali).

### 19.2 Reka bentuk baharu

- Jenama dikekalkan: teal/zamrud + navy gelap + aksen emas (tiada tukar identiti warna).
- WAJAH PEMBELI (tema awan cerah): latar gradien langit `linear-gradient(180deg,#bae6fd → #e0f2fe → #ffffff)` + `body::before` 5 blob radial-gradient putih kabur dengan animasi `awanTerapung` 30s perlahan (dimatikan bila `prefers-reduced-motion`); kad putih kaca (`rgba(255,255,255,.94)` + `backdrop-filter:blur(8px)`, jejari 20px, bayang berlapis 1px/12px/28px); header gradien navy `#0b2545 → #123a6d → #0f766e` + garis bawah emas 3px; butang 3D sebenar — gradien teal `#2dd4bf → #0d9488 → #0f766e`, tepi bawah timbul `box-shadow:0 4px 0 #115e59`, `:active translateY(4px)` + bayang mengecut; input bayang dalam + glow fokus teal (`0 0 0 3px rgba(13,148,136,.25)`); label dengan `::before` lencana gradien 3D (titik teal berbayang); tajuk kad navy dengan bar emas bawah (`h2::after` gradien `#f59e0b → #fbbf24`); lencana status "Siap" gradien hijau + glow lembut `0 0 12px rgba(34,197,94,.45)`.
- WAJAH ADMIN (hacker, kekal gelap): latar `#050805` + grid samar hijau (`linear-gradient(rgba(0,255,65,.05))`), kad `#0a120a` + glow neon `0 0 24px rgba(74,222,128,.14)`; tajuk mono bercahaya; butang hacker 3D — gradien `#22c55e → #166534`, timbul `0 4px 0 #052e16` + glow, `:active translateY(4px)`; input mono gelap + glow fokus hijau.
- FON (Google Fonts + fallback sistem kukuh — PWA luar talian): tajuk `Poppins` 700 / `Plus Jakarta Sans` 800; badan `Plus Jakarta Sans` / `Inter`; admin mono `JetBrains Mono`. Fallback: `--fon-badan:'Plus Jakarta Sans','Inter',system-ui,...`, `--fon-mono:'JetBrains Mono',ui-monospace,Menlo,Consolas,...` — jika CDN tiada, paparan kekal lawa.
- Semua butang kekal ≥44px (butang 54px, kecil 44px, nav 52px); kontras teks kekal boleh dibaca; animasi hanya awan perlahan (mesra telefon, tidak pening).
- Versi + cache: `ARC_VERSI="2.1"`, `ARC_CACHE="arc-relief-v2-1"`, sw.js cache sama, manifest + meta `theme_color="#0b2545"` (navy header baharu).

### 19.3 Fail yang berubah (vs v2.0.2)

- `index.html`: 2392 → 2464 baris (blok `<style>` baharu + 3 pautan fon + 6 rentetan versi); tiada perubahan DOM/JS lain.
- `sw.js`: cache `arc-relief-v2-1` sahaja (+ komen v2.1).
- `manifest.json`: `theme_color` `#0f766e` → `#0b2545` sahaja.
- `Code.gs`, `ikon.svg`: tidak berubah (Code.gs sama bait v2.0.2).
- `_audit/`: `patch_v21.py` (pemasang) + `v21_style.css` (CSS baharu penuh).
- `_test/`: `ujian-arc9.cjs` (baharu) + salinan regresi `ujian-arc7-v21.cjs` + `ujian-arc8-v21.cjs`.

### 19.4 Ujian baharu — ujian-arc9.cjs (47/47, DUA kali)

`_test/ujian-arc9.cjs` (jsdom — sedar jsdom TIDAK render visual, jadi uji apa yang boleh diuji): §0 fon Google wujud (4 keluarga) + 3 fallback kukuh; §1 gradien langit + awan (`radial-gradient` + `@keyframes awanTerapung` + `prefers-reduced-motion`) + kad kaca bayang berlapis/jejari 20px/blur + header navy→teal + emas + butang 3D (gradien + `0 4px 0` + `:active translateY(4px)`) + `label::before` lencana gradien + input glow fokus + lencana Siap bercahaya + butang ≥44px; §2 versi/cache v2.1 + manifest `#0b2545` + CORS text/plain kekal + Code.gs sama bait v2.0.2 + URL baris 5 kekal + 10 zip lama tidak berubah; §3 DOM muat tanpa ralat jsdom + id penting wujud (`linkAdmin`, `pinAdmin2`, `btnLoginAdmin2`, `adminDash`, `btnHantarBeli` "Hantar", `btnCariAmbil` "Semak Status", + 7 id aliran lain); §4 wajah pembeli masih tanpa "main.spl"/".rox"/"Mod A"/"ff42"; §5 admin kekal gelap (`#050805`/`#0a120a` + grid + glow + mono JetBrains Mono + butang hacker 3D); §6 aliran komersial hidup (demo submit → login admin → Jana → Siap → pembeli Semak Status → butang "Pasang ke aSc" + "Muat Turun Fail"); §7 log masuk live mock-OK buka dashboard + lencana "Dalam talian — Komersial v2.1" + listAll text/plain PIN 202020; §8 spot-check regresi (ff42 sama bait, Jitra 81/42/34/35, Jun TIADA_GURU). **47/47 lulus DUA kali.**

### 19.5 Regresi -v21 (salinan dihalakan ke kod v2.1)

- `ujian-arc7-v21.cjs` **65/65 lulus DUA kali**; `ujian-arc8-v21.cjs` **21/21 lulus DUA kali**.
- Perubahan jangkaan dalam salinan `-v21` (sahaja): DIR dihalakan ke folder v2.1; versi/cache → `2.1` / `arc-relief-v2-1` (tajuk log, §0 versi/tajuk/sw, arc7 §4 `infoSistem` `/v2\.1/`, arc8 mock ping `versi:"v2.1"` + §4 `versiApp`/`cacheApp`); semakan Code.gs TIDAK diubah (Code.gs v2.1 sama bait v2.0.2/v2.0.1 — arc7 §0 kekal semak `versi: 'v2.0'` dalam Code.gs, arc8 §0 kekal semak sama bait dengan Code.gs v2.0.1 + zip v2.0.1 tidak berubah). Semua ujian TINGKAH LAKU lulus tanpa perubahan.
- `node --check` lulus: kedua-dua blok `<script>` index.html + sw.js + Code.gs (sebagai salinan `.js`) + ketiga-tiga fail ujian (`ujian-arc9.cjs`, `ujian-arc7-v21.cjs`, `ujian-arc8-v21.cjs`).
- Folder v2.0.2 tidak disentuh; zip lama tidak berubah (disahkan SHA penuh dalam ujian arc9 §2).

### 19.6 Caveat jujur v2.1

- Rombakan visual sahaja — aliran komersial + backend tidak disentuh. Jangan dakwa v2.1 live selagi Naim belum upload (index.html + sw.js + manifest.json sahaja; Code.gs JANGAN deploy semula).
- jsdom tidak render visual — rupa sebenar (awan, kilau 3D, fon Google) mesti disahkan Naim secara visual di telefon/pelayar sebenar selepas upload + hard refresh.
- Fon Google dimuat dari CDN — luar talian, fallback sistem (`Plus Jakarta Sans` tiada → `Inter`/system-ui) kekal lawa; tiada kebergantungan fungsi pada CDN (fon sahaja).
- `ARC_BAYARAN` masih kosong (menunggu Naim) — kekal seperti v2.0–v2.0.2.
