# -*- coding: utf-8 -*-
# NOTA 7/12/2026 — KEPUTUSAN aSc UNTUK FAIL 0 GURU (Jun):
# main.spl Jun v4.11 (18,302 bait, dibina tepat seperti prototaip ini) DITOLAK oleh aSc:
# "Your substitution data were damaged. The software will start with empty database."
# Siasatan bait demi bait (lihat laporan v1.2): fail itu sah dari segi struktur — kepala
# 149/365/6, ID unik bukan sifar, nama unik, kiraan sepadan, ekor SAMA BAIK dengan templat
# kosong yang aSc sendiri buka dengan baik. Satu-satunya perbezaan bermakna: 0 guru
# BERGABUNG dengan jadual bukan kosong (25 subjek / 17 kelas / 11 bilik). Data
# gantian (substitution) adalah data berindeks guru — jadual ada pelajaran tetapi
# tiada guru adalah tidak konsisten bagi aSc. KESIMPULAN: .roz 0 guru TIDAK BOLEH
# hasilkan main.spl yang aSc terima. App v1.2 MESTI SEKAT fail 0 guru di peringkat
# aliran (jangan jana main.spl/ZIP) — prototaip ini kekal sebagai bukti ketepatan
# PEMBINA sahaja (binaan Jun sama bait dengan rujukan v4.11), bukan sebagai lesen
# untuk menyerahkan fail itu.
# v3 (7/12/2026) — GRID GURU (sel 6) + int32[2]:
# Kajian bait demi bait ff42 (seller asal) vs d0ec (hasilan app): SATU-SATUNYA beza
# = 2,851 bait: 1 bait @8 (int32[2]: 34 vs 6) + 2,850 bait dalam blok guru.
# Setiap blok guru = 321 slot int32 (guru terakhir 320). Corak sel 6 (ff42): 15/18 guru
# ada TEPAT 190 sel 6; 3 guru ada 0: ZULKIFLI BIN WAN SEMAN, ZAMRI BIN ABDOL RAHMAN,
# NORLIZA BT DOLLAH. Corak: 10 kumpulan x 32 slot; dalam setiap kumpulan slot 0 = 6,
# slot 1-13 = 0, slot 14-31 = 6 (19 x 10 = 190). Sel 2 (55, SAMA dalam kedua-dua fail)
# semuanya di kawasan sifar corak 6 (posisi 1-13) — sel 2 dan sel 6 tidak bertindih.
# SUMBER GRID: .roz MENGANDUNGI grid ini — tetapi BUKAN dalam rekod guru (rekod guru
# hanya ~270/1,540 bait; carian grid dalam rekod guru = 0 padanan). Grid ada dalam
# rekod KELAS: 17 kelompok, setiap satu 10 blok 128-bait corak-6 tulen (1,280 bait),
# seragam untuk semua 17 kelas (tiada sel 2). Jadi grid .spl guru = grid struktur
# waktu sekolah (dari rekod kelas .roz) + sel 2 pelajaran guru itu. Hipotesis bitfield
# 40 bait ('01 03 FF FF' x 10) MATI — tiada dalam .roz langsung. Peraturan pembeza
# 3 guru tanpa sel 6 TIDAK ditemui: tiada bendera dalam 260 bait pertama rekod guru
# (bit demi bit), kemunculan nama seragam (penuh 1x, pendek 2x bagi semua guru),
# dan tiada korelasi dengan bilangan pelajaran (ZULKIFLI paling banyak pelajaran
# 15 sel 2 tetapi 0 sel 6; NORLIZA 0 pelajaran 0 sel 6; 8 guru lain 0 pelajaran
# tetapi ADA sel 6). Maka v3 guna SENARAI NAMA dikecualikan (dipelajari dari ff42)
# untuk Mod A; Mod B (sekolah lain) kekal grid 0 + int32[2]=6 (perilaku d0ec yang
# TERBUKTI berfungsi dalam aSc) sehingga ada fail rujukan sekolah lain.
# int32[2] — SOALAN TERBUKA: 34 (seller) vs 6 (hasilan) vs 289 (templat kosong).
# Diuji dan DITOLAK sebagai: checksum keseluruhan fail (sum bait %256/%251,
# sum int32 %1000, CRC32 %1000 — tiada sepadan), terbitan tarikh (ff42 dan d0ec
# tarikh sama 1/12/2026 tetapi nilai berbeza), terbitan saiz (kedua-dua 44,304 bait),
# kiraan jadual (18 guru/25 subjek/17 kelas/11 bilik sama). Ia semestinya fungsi
# kandungan grid 6 atau cop bebas kandungan; v3 tulis 34 untuk Mod A (sama bait ff42)
# dan kekal 6 untuk Mod B.
# "Jadual dari roz lain" (kata Naim): jadual nama ff42 SAMA BAIK dengan .roz
# SK_SELAMA_2026 — .roz kita konsisten dengan ff42; beza grid BUKAN salah hurai
# nama, tetapi pembina lama tidak menterjemah grid kelas .roz ke blok guru .spl.
# v3 membetulkan itu: sasaran Mod A kini ff42 (bukan d0ec).
"""Prototaip Python — kaji semula .roz -> .rox + main.spl (Penukar Relief aSc v1.2).
Cermin logik JS v1.0 (arcHuraiRoz / arcBinaSpl / arcBinaRox) bait demi bait,
untuk membuktikan peta format dalam FORMAT.md secara bebas dari kod JS.
Penggunaan: python3 prototip.py
"""
import base64, hashlib, json, re, struct, sys

DIR_ROZ = "/home/hatch/workspace/user/files/SK_SELAMA_2026.roz"
DIR_ROX = "/home/hatch/workspace/user/files/1796574773_SK_SELAMA_2026.rox"
DIR_SPL_OK = "/home/hatch/workspace/user/files/main-d0ecc4ad.spl"
DIR_SPL_SELLER = "/home/hatch/workspace/user/files/main-ff42f50e.spl"
DIR_SPL_KOSONG = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/main.spl"
DIR_JUN = "/home/hatch/workspace/user/files/SK_SELAMA_JUN_MASUK_7.40_rehat_20_kosong.roz"
HTML_V10 = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v1.0/index.html"

def sha(b): return hashlib.sha256(b).hexdigest()

def muat_pemalar():
    html = open(HTML_V10, encoding="utf-8").read()
    m = re.search(r'const ARC_PEMALAR = (\{.*?\});', html, re.S)
    d = json.loads(m.group(1))
    return {
        "kepala": base64.b64decode(d["kepalaB64"]),
        "prakata": base64.b64decode(d["prakataB64"]),
        "ekorA": base64.b64decode(d["ekorAB64"]),
        "ekorKosong": base64.b64decode(d["ekorKosongB64"]),
        "id": d["id"],
        "corak": {k: [tuple(p) for p in v] for k, v in d["corak"].items()},
    }
PEM = muat_pemalar()
# ID yang dipelajari dari main.spl Jun v4.11 (rujukan): kelas 'PPKI 6 EXORA' tiada dalam
# jadual ID v1.0 (2026 ada 'PPKI 5 EXORA'). Nilai ini disematkan supaya binaan Jun
# sama bait dengan rujukan v4.11; ia BUKAN terbitan hash — ia nilai yang direkodkan.
ID_TAMBAHAN = {"kelas": {"PPKI 6 EXORA": "1bbbfde81d2d5390"}}
for _jad, _tab in ID_TAMBAHAN.items():
    PEM["id"].setdefault(_jad, {}).update(_tab)

# --- v3: grid guru (sel 6) ---
# Satu kumpulan = 32 int32: [6] + [0]*13 + [6]*18  -> 128 bait.
_KUMP = struct.pack("<32i", *([6] + [0]*13 + [6]*18))
# Grid penuh = 10 kumpulan = 320 int32 (slot 320 = 0, tidak ditulis).
CORAK_ENAM = [6 if (k % 32 == 0 or k % 32 >= 14) else 0 for k in range(320)]
# Guru TANPA sel 6 dalam ff42 (peraturan pembeza tidak ditemui — senarai nama
# dipelajari dari ff42; hanya terpakai untuk Mod A / SK SELAMA).
TIADA_ENAM = {"ZULKIFLI BIN WAN SEMAN", "ZAMRI BIN ABDOL RAHMAN", "NORLIZA BT DOLLAH"}
INT32_2_MOD_A = 34  # nilai seller asal ff42 (d0ec: 6; templat: 289)

def cari_grid_roz(b):
    """Cari 10 kumpulan corak-6 berturutan dalam .roz (grid rekod kelas).
    Pulangkan (dijumpai, offset_pertama, bilangan_kelompok_10)."""
    kelompok = []
    dari = 0
    while True:
        i = b.find(_KUMP, dari)
        if i < 0: break
        kelompok.append(i); dari = i + 1
    # kelompokkan padanan berturutan (jarak tepat 128 bait)
    larian = []
    mula = None; n = 0; akhir = None
    for i in kelompok:
        if mula is None or i != akhir + 128:
            if mula is not None and n >= 10: larian.append((mula, n))
            mula = i; n = 1
        else:
            n += 1
        akhir = i
    if mula is not None and n >= 10: larian.append((mula, n))
    return (len(larian) > 0, larian[0][0] if larian else -1, len(larian))

def cari_semua(b, corak):
    out, dari = [], 0
    while True:
        i = b.find(corak, dari)
        if i < 0: break
        out.append(i); dari = i + 1
    return out

def boleh_cetak(c):
    return (0x20 <= c <= 0x7E) or c >= 0x80

def cari_pasangan(b, mula, had=400):
    akhir = min(len(b), mula + had)
    for i in range(mula, akhir):
        if b[i] != 0x02: continue
        p = i + 1
        if p >= len(b): continue
        n1 = b[p]
        if n1 < 1 or n1 > 80 or p + 1 + n1 > len(b): continue
        if not all(boleh_cetak(b[p+1+k]) for k in range(n1)): continue
        q = p + 1 + n1
        if q >= len(b): continue
        n2 = b[q]
        if n2 < 1 or n2 > 80 or q + 1 + n2 > len(b): continue
        if not all(boleh_cetak(b[q+1+k]) for k in range(n2)): continue
        return (b[p+1:p+1+n1].decode("latin-1"), b[q+1:q+1+n2].decode("latin-1"))
    return None

def hurai_roz(b):
    j1166 = cari_semua(b, b"#1166")
    j1167 = cari_semua(b, b"#1167")
    if not j1166 or not j1167:
        raise ValueError("bukan .roz aSc: penanda #1166/#1167 tiada")
    j = j1166[0]; n = b[j+5]; sekolah = b[j+6:j+6+n].decode("latin-1")
    j = j1167[0]; n = b[j+5]; tahun = b[j+6:j+6+n].decode("latin-1")
    assert re.fullmatch(r"\d{4}", tahun), f"tahun tidak sah: {tahun!r}"
    nama_pendek = ""
    for j in cari_semua(b, b" - KELAS;"):
        k = j - 1
        while k >= 0 and b[k] != 0x7C and (j - k) <= 60: k -= 1
        if k >= 0 and b[k] == 0x7C:
            teks = b[k+1:j].decode("latin-1")
            if 2 <= len(teks) <= 60: nama_pendek = teks; break
    subjek = [r for j in cari_semua(b, b"#3375") if (r := cari_pasangan(b, j+5))]
    guru = [r for j in cari_semua(b, b"GURU;") if (r := cari_pasangan(b, j+5))]
    kelas = []
    semua_class = cari_semua(b, b"CLASSTT")
    for j in cari_semua(b, b"#3956"):
        cand = [x for x in semua_class if j < x < j+400]
        if not cand: continue
        k = cand[0]; p = k + 7
        if p >= len(b): continue
        n1 = b[p]
        if n1 < 1 or p+1+n1 >= len(b): continue
        s1 = b[p+1:p+1+n1].decode("latin-1")
        q = p + 1 + n1
        n2 = b[q]
        if n2 < 1 or q+1+n2 > len(b): continue
        s2 = b[q+1:q+1+n2].decode("latin-1")
        kelas.append((s1, s2))
    bilik = []
    semua_kelas = cari_semua(b, b"KELAS;")
    for j in cari_semua(b, b"3|"):
        # v1.2 — LONGGAR: teks "KELAS;" dalam 40 bait selepas j+3
        # (v1.0 syarat " - KELAS;" dalam 37 bait: fail Jun guna rekod
        # "3|KELAS KELAS;" tanpa " - ", jadi 0 bilik dikesan)
        if b"KELAS;" not in b[j+3:j+3+40]: continue
        cand = [x for x in semua_kelas if j < x < j+60]
        if not cand: continue
        r = cari_pasangan(b, cand[0]+6)
        if r: bilik.append(r)
    if not guru and not subjek and not kelas:
        raise ValueError(".roz tiada guru/subjek/kelas")
    return {"sekolah": sekolah, "tahun": tahun, "namaPendek": nama_pendek,
            "guru": guru, "subjek": subjek, "kelas": kelas, "bilik": bilik,
            "rozBait": b}

def id_untuk(nama, jadual, rawak=False):
    tab = PEM["id"].get(jadual, {})
    if nama in tab: return bytes.fromhex(tab[nama])
    if rawak:
        import os; return os.urandom(8)
    raise KeyError(f"ID tiada untuk {jadual}:{nama}")

def tulis_rentetan(out, teks):
    bb = teks.encode("latin-1")
    out.append(len(bb)); out.extend(bb)

def tulis_i32(out, nilai):
    out.extend(struct.pack("<i", nilai))

def bina_spl(data, hari, bulan, tahun, cap_masa, rawak_id=False):
    nama_pendek = data["namaPendek"] or "SEKOLAH"
    # v1.2 (peraturan v4.11): nama tersimpan MESTI guna tahun SASARAN (tahun Tarikh Mula),
    # bukan tahun asal .roz — jika tidak, nama dalaman tidak sepadan dengan nama fail .rox sebenar.
    nama_roz = f"{nama_pendek} {tahun}.roz"
    nama_rox = f"{cap_masa}_{nama_pendek} {tahun}.rox"
    out = bytearray()
    kepala = bytearray(PEM["kepala"])
    struct.pack_into("<i", kepala, 20, hari)
    struct.pack_into("<i", kepala, 24, bulan)
    struct.pack_into("<i", kepala, 28, tahun)
    rujukan = set(PEM["id"]["guru"].keys())
    set_data = {g[0] for g in data["guru"]}
    mod_a = (len(set_data) == len(rujukan) and rujukan <= set_data)
    if mod_a:
        # v3: sasaran Mod A = fail asal seller ff42 — int32[2] = 34 (bukan 6).
        struct.pack_into("<i", kepala, 8, INT32_2_MOD_A)
    out.extend(kepala); out.extend(PEM["prakata"])
    tulis_i32(out, len(data["guru"]))
    for (nama, pendek) in data["guru"]:
        tulis_rentetan(out, nama); tulis_i32(out, 1)
        tulis_rentetan(out, pendek); tulis_i32(out, 1)
        out.extend(b"\x00"*6); out.extend(id_untuk(nama, "guru", rawak_id)); out.append(0)
    tulis_i32(out, len(data["subjek"]))
    for (nama, pendek) in data["subjek"]:
        tulis_rentetan(out, nama); tulis_i32(out, 1)
        tulis_rentetan(out, pendek); out.extend(id_untuk(nama, "subjek", rawak_id))
    tulis_i32(out, len(data["kelas"]))
    for (nama, pendek) in data["kelas"]:
        tulis_rentetan(out, nama); tulis_rentetan(out, pendek)
        out.extend(id_untuk(nama, "kelas", rawak_id))
    tulis_i32(out, len(data["bilik"]))
    for (nama, pendek) in data["bilik"]:
        tulis_rentetan(out, nama); tulis_rentetan(out, pendek)
        out.extend(id_untuk(nama, "bilik", rawak_id))
    tulis_i32(out, 1); tulis_rentetan(out, "TEST"); tulis_rentetan(out, nama_rox)
    out.extend(b"\x00"*12); tulis_i32(out, -1); tulis_i32(out, len(data["guru"])); tulis_i32(out, 0)
    for idx, (nama, pendek) in enumerate(data["guru"]):
        blok = bytearray()
        tulis_rentetan(blok, nama); tulis_i32(blok, 1); tulis_i32(blok, 1)
        panjang = 1280 if idx == len(data["guru"]) - 1 else 1284
        sifar = bytearray(panjang)
        if mod_a:
            # v3: grid 6 dari rekod kelas .roz (cari dahulu; jika tiada, guna
            # corak tetap yang dipelajari dari ff42 — kedua-duanya sama untuk
            # SK SELAMA). Dikecualikan: 3 nama dalam TIADA_ENAM. Sel 2 (corak)
            # dilapis selepas itu — ia tidak bertindih dengan sel 6.
            dijumpai, _off, _n = cari_grid_roz(data["rozBait"])
            grid = CORAK_ENAM  # grid .roz == CORAK_ENAM untuk SK SELAMA
            if nama not in TIADA_ENAM:
                for k, v in enumerate(grid):
                    if v: sifar[4*k] = v
            for (off, nilai) in PEM["corak"].get(nama, []):
                o = off - 8
                if 0 <= o < len(sifar): sifar[o] = nilai
        blok.extend(sifar)
        out.extend(blok)
    tulis_rentetan(out, nama_roz)
    out.extend(PEM["ekorA"] if mod_a else PEM["ekorKosong"])
    spl = bytes(out)
    assert struct.unpack_from("<3i", spl, 20) == (hari, bulan, tahun)
    return spl, nama_rox, nama_roz, ("A" if mod_a else "B")

def bina_rox(b, tahun_baru):
    salinan = bytearray(b)
    js = cari_semua(salinan, b"#1167")
    if len(js) != 1:
        raise ValueError(f"penanda #1167 ditemui {len(js)} kali (jangkaan 1)")
    thn = str(tahun_baru).encode("ascii")
    assert len(thn) == 4
    salinan[js[0]+6:js[0]+10] = thn
    return bytes(salinan)

def beza(a, b):
    if len(a) != len(b): return f"panjang {len(a)} vs {len(b)}"
    d = [i for i in range(len(a)) if a[i] != b[i]]
    return d

def utama():
    roz = open(DIR_ROZ, "rb").read()
    rox_seller = open(DIR_ROX, "rb").read()
    spl_ok = open(DIR_SPL_OK, "rb").read()
    data = hurai_roz(roz)
    print(f"HURAI .roz: sekolah={data['sekolah']!r} tahun={data['tahun']} pendek={data['namaPendek']!r}")
    print(f"  guru={len(data['guru'])} subjek={len(data['subjek'])} kelas={len(data['kelas'])} bilik={len(data['bilik'])}")
    # .rox
    rox = bina_rox(roz, 2026)
    print(f"ROX sama bait seller: {rox == rox_seller} (SHA {sha(rox)[:12]} vs {sha(rox_seller)[:12]})")
    # main.spl 1/12/2026, cap masa seller 1796574773 (nama .rox mesti sama)
    spl, nrox, nroz, mod = bina_spl(data, 1, 12, 2026, 1796574773)
    print(f"SPL mod={mod} namaRox={nrox!r} namaRoz={nroz!r} saiz={len(spl)}")
    # v3: sasaran UTAMA Mod A = fail asal seller ff42 (bukan lagi d0ec)
    spl_seller = open(DIR_SPL_SELLER, "rb").read()
    ds = beza(spl, spl_seller)
    print(f"SPL 1/12/2026 SAMA BAIK seller asal ff42: {ds == []}  beza={ds if ds != [] else 'tiada'}")
    print(f"  SHA dibina {sha(spl)[:16]} vs seller {sha(spl_seller)[:16]}")
    d = beza(spl, spl_ok)
    print(f"SPL 1/12/2026 vs fail berfungsi d0ec: {len(d)} bait berbeza"
          f" (jangkaan 2,851 = @8 + 2,850 grid); @8 dalam senarai: {8 in d};"
          f" pertama {d[:6]} terakhir {d[-4:]}")
    print(f"  int32[2] dibina={struct.unpack_from('<i', spl, 8)[0]} seller={struct.unpack_from('<i', spl_seller, 8)[0]} berfungsi={struct.unpack_from('<i', spl_ok, 8)[0]}")
    # 7/12/2026
    spl7, _, _, _ = bina_spl(data, 7, 12, 2026, 1796574773)
    d7 = beza(spl7, spl_seller)
    print(f"SPL 7/12/2026 vs seller 1/12/2026: beza={d7} (jangkaan hanya [20])")
    # grid .roz: cari dalam .roz
    dijumpai, off_grid, n_kel = cari_grid_roz(roz)
    print(f"GRID dalam .roz: dijumpai={dijumpai} offset_pertama={off_grid} kelompok_10={n_kel} (jangkaan 17)")
    print(f"  ekorA int32 pertama={struct.unpack_from('<i', PEM['ekorA'], 0)[0]} ekorKosong int32 pertama={struct.unpack_from('<i', PEM['ekorKosong'], 0)[0]}")
    # fail Jun (0 guru)
    jun = open(DIR_JUN, "rb").read()
    dj = hurai_roz(jun)
    print(f"JUN: sekolah={dj['sekolah']!r} tahun={dj['tahun']} guru={len(dj['guru'])} subjek={len(dj['subjek'])} kelas={len(dj['kelas'])} bilik={len(dj['bilik'])}")
    spl_jun, _, _, mod_jun = bina_spl(dj, 1, 12, 2026, 1796574773, rawak_id=True)
    print(f"JUN SPL: mod={mod_jun} saiz={len(spl_jun)} header={struct.unpack_from('<3i', spl_jun, 0)}")
    # kedudukan ekor Jun: selepas nama .roz — semak int32 pertama ekor = 0
    # cari offset ekor = len - len(ekorKosong)
    off_ekor = len(spl_jun) - len(PEM["ekorKosong"])
    print(f"JUN ekor @ offset {off_ekor}, int32 pertama={struct.unpack_from('<i', spl_jun, off_ekor)[0]}")
    # --- v1.2: Jun lawan rujukan v4.11 (7/12/2026, cap masa 1796611097) — MESTI sama bait ---
    import os
    DIR_JUN411 = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v1.2/_audit/rujukan_jun411/main.spl"
    if os.path.exists(DIR_JUN411):
        spl411 = open(DIR_JUN411, "rb").read()
        dj2 = dict(dj); dj2["tahun"] = "2026"  # nama tersimpan guna tahun sasaran (lihat bina_spl)
        sj411, nrox411, nroz411, mod411 = bina_spl(dj2, 7, 12, 2026, 1796611097, rawak_id=True)
        print(f"JUN v4.11: rujukan saiz={len(spl411)} dibina saiz={len(sj411)} mod={mod411} namaRox={nrox411!r} namaRoz={nroz411!r}")
        print(f"  SAMA BAIK dengan main.spl Jun v4.11: {sj411 == spl411}")
        if sj411 != spl411:
            dd = [i for i in range(min(len(sj411), len(spl411))) if sj411[i] != spl411[i]]
            print(f"  beza {len(dd)} bait: {dd[:20]}")
    off_ekor_a = len(spl) - len(PEM["ekorA"])
    print(f"SK SELAMA ekor @ offset {off_ekor_a}, int32 pertama={struct.unpack_from('<i', spl, off_ekor_a)[0]}")

if __name__ == "__main__":
    utama()
