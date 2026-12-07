# -*- coding: utf-8 -*-
"""Tambah sekatan 0 guru (keputusan aSc 7/12/2026) ke build_v12.py.
Idempoten: setiap langkah dilangkau jika sudah digunakan. Simpan selepas
setiap langkah supaya kegagalan kemudian tidak hapuskan kerja awal.
Jalankan: python3 edit_sekatan.py"""
import sys

P = 'build_v12.py'
s = open(P, encoding='utf-8').read()

def simpan():
    global s
    open(P, 'w', encoding='utf-8').write(s)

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
    simpan()
    print('OK:', nama)

# --- 1. arcSemakAdaGuru + panggil dalam arcJanaDariRoz ---
langkah('1 arcSemakAdaGuru',
r'''function arcJanaDariRoz(rozBait, tarikhMula, capMasaSaat){
  if(!tarikhMula || typeof tarikhMula.getTime!=="function" || isNaN(tarikhMula.getTime())) throw new Error("Tarikh Mula tidak sah — pilih tarikh dari kalendar.");
  const dataRoz=arcHuraiRoz(rozBait); // lempar ralat jika .roz tidak sah''',
r'''/* SEKATAN 0 GURU (keputusan aSc 7/12/2026): main.spl Jun v4.11 (18,302 bait,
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
  arcSemakAdaGuru(dataRoz); // SEKAT 0 guru — jangan bina langsung''')

# --- 2. Aliran utama: sekat di peringkat pilih fail (pembedahan ikut baris) ---
if 'SEKAT SEPENUHNYA (keputusan aSc 7/12/2026) - ringkasan masih' in s:
    print('LANGKAU (sudah ada): 2 sekat pilih fail')
else:
    garis = s.split('\n')
    idx = [i for i, l in enumerate(garis) if 'if(data.guru.length===0){ arcTunjukStatus(amaran' in l]
    assert len(idx) == 1, idx
    i = idx[0]
    assert 'else if(!data.namaPendek)' in garis[i+1], garis[i+1][:80]
    assert 'else { amaran.innerHTML' in garis[i+2], garis[i+2][:80]
    assert garis[i+3].strip() == '"      btnJana.disabled=false;\\n"', repr(garis[i+3])
    def pyline(js):
        return '             "' + js.replace('"', '\\"') + '\\n"'
    baru = [
        pyline('      if(data.guru.length===0){'),
        pyline('        // SEKAT SEPENUHNYA (keputusan aSc 7/12/2026) - ringkasan masih'),
        pyline('        // dipaparkan di atas supaya pengguna faham ia bukan ralat baca fail.'),
        pyline('        try{ arcSemakAdaGuru(data); }catch(e){ arcTunjukStatus(amaran, "ralat", e.message); }'),
        pyline('        btnJana.disabled=true;'),
        pyline('      }'),
        pyline('      else if(!data.namaPendek){ arcTunjukStatus(amaran, "amaran", "Nama pendek sekolah tidak dapat dibaca dari fail .roz — nama fail akan guna “SEKOLAH”. Semak fail .roz anda."); btnJana.disabled=false; }'),
        pyline('      else { amaran.innerHTML=""; btnJana.disabled=false; }'),
    ]
    garis[i:i+4] = baru
    s = '\n'.join(garis)
    simpan()
    print('OK: 2 sekat pilih fail')

# --- 3. Portal: tolak penyerahan 0 guru — langkah html (8g, sebelum seksyen 9) ---
langkah('3 tolak penyerahan Portal',
'''# ---------- 9. arcTukarTab 3 tab + wiring bawah ----------''',
'''# ---------- 8g. Portal: tolak penyerahan 0 guru (guru hantar) ----------
html = ganti(html,
  '    try{ arcBacaInfoRoz(rozPortal); }catch(e){ arcTunjukStatus(el, "ralat", e.message); return; }',
  '    try{ const dataPortal=arcHuraiRoz(rozPortal); arcSemakAdaGuru(dataPortal); }catch(e){ arcTunjukStatus(el, "ralat", e.message); return; }')

# ---------- 9. arcTukarTab 3 tab + wiring bawah ----------''')

# --- 4. Portal admin: simpan data hurai ---
langkah('4a isytihar arcDataRozDipilih',
'let arcRozDipilih=null; // .roz permohonan yang dipilih admin (untuk Jana pembina)',
'let arcRozDipilih=null; // .roz permohonan yang dipilih admin (untuk Jana pembina)\nlet arcDataRozDipilih=null; // data hurai .roz permohonan yang dipilih admin')
langkah('4b sekat di arcBukaJanaAdmin',
r'''    const data=arcHuraiRoz(roz);
    arcRozDipilih=roz;
    const rujukan=Object.keys(ARC_PEMALAR.id.guru);''',
r'''    const data=arcHuraiRoz(roz);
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
    const rujukan=Object.keys(ARC_PEMALAR.id.guru);''')
langkah('4c reset arcDataRozDipilih',
'''  arcRozDipilih=null;
  infoEl.textContent="Mengambil fail .roz permohonan…";''',
'''  arcRozDipilih=null; arcDataRozDipilih=null;
  infoEl.textContent="Mengambil fail .roz permohonan…";''')

# --- 5. Portal admin Generate: semak semula + jangan sandaran untuk TIADA_GURU ---
langkah('5a jangan sandaran TIADA_GURU',
'''        // SANDARAN: pembina gagal untuk .roz ini — cuba tampal-tarikh pada''',
'''        if(eBina && eBina.arcKod==="TIADA_GURU") throw eBina; // SEKATAN 0 GURU MUTLAK — jangan cuba sandaran tampal-tarikh
        // SANDARAN: pembina gagal untuk .roz ini — cuba tampal-tarikh pada''')
langkah('5b semak semula sebelum bina',
r'''      let roz=arcRozDipilih;
      if(!roz){
        const ambil=await arcPanggilBackend("getRoz", {pin:arcPinSemasa(), id:arcDipilih.id});
        if(!ambil.ok) throw new Error(ambil.ralat||"Gagal ambil fail .roz permohonan.");
        roz=arcB64KeBait(ambil.rozB64);
      }''',
r'''      let roz=arcRozDipilih;
      if(!roz){
        const ambil=await arcPanggilBackend("getRoz", {pin:arcPinSemasa(), id:arcDipilih.id});
        if(!ambil.ok) throw new Error(ambil.ralat||"Gagal ambil fail .roz permohonan.");
        roz=arcB64KeBait(ambil.rozB64);
      }
      // Pertahanan mendalam: semak semula 0 guru sebelum bina (permohonan lama).
      arcSemakAdaGuru(arcDataRozDipilih || arcHuraiRoz(roz));''')

# --- 6. Eksport semakAdaGuru untuk ujian ---
langkah('6 eksport ARC1',
'  sahkanTarikhSpl:arcSahkanTarikhSpl, namaRoxDariSpl:arcNamaRoxDariSpl,',
'  sahkanTarikhSpl:arcSahkanTarikhSpl, namaRoxDariSpl:arcNamaRoxDariSpl, semakAdaGuru:arcSemakAdaGuru,')

print('SELESAI')
