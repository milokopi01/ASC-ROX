#!/usr/bin/env python3
"""Patch v1.2.2 — Laporan Ralat / Diagnostik untuk Penukar Relief aSc.
Jalankan dari folder kerja v1.2.2:  python3 _audit/patch_v122.py
Semua penggantian mesti tepat 1 padanan — jika tidak, skrip berhenti.
Tidak ubah logik penjanaan (Mod A/B, sekat 0 guru, tolak 1993)."""
import sys

P = "/home/hatch/workspace/goals/school-timetable-extension-file-delivery/files/asc-relief-converter-v1.2.2/index.html"

def rep(s, lama, baru, n=1):
    c = s.count(lama)
    assert c == n, f"PADANAN {c} (jangka {n}) untuk: {lama[:90]!r}"
    return s.replace(lama, baru)

s = open(P, encoding="utf-8").read()

# ---------- 1. Versi dipaparkan ----------
s = rep(s, "<title>Penukar Relief aSc — Hantar .roz Sahaja (v1.2.1)</title>",
        "<title>Penukar Relief aSc — Hantar .roz Sahaja (v1.2.2)</title>")
s = rep(s, "<p><b>Hantar .roz Sahaja (v1.2.1)</b>",
        "<p><b>Hantar .roz Sahaja (v1.2.2)</b>")
s = rep(s, "<!-- ============ TAB 1: HANTAR .roz SAHAJA (aliran utama v1.2.1) ============ -->",
        "<!-- ============ TAB 1: HANTAR .roz SAHAJA (aliran utama v1.2.2) ============ -->")
s = rep(s, "Penukar Relief aSc v1.2.1 — Hantar .roz Sahaja &nbsp;•&nbsp; Fail asal",
        "Penukar Relief aSc v1.2.2 — Hantar .roz Sahaja &nbsp;•&nbsp; Fail asal")
s = rep(s, "/* Penukar Relief aSc v1.2.1 — Hantar .roz Sahaja.",
        "/* Penukar Relief aSc v1.2.2 — Hantar .roz Sahaja.")
s = rep(s, """   label bukan-4-aksara. */""",
        """   label bukan-4-aksara.
   v1.2.2: Laporan Ralat / Diagnostik — arcBinaLaporanRalat (tulen,
   segerak) imbas fail, kira penanda, beri petunjuk automatik; UI tunjuk
   <details> "Lihat Laporan Ralat" + butang Salin / Muat Turun .txt pada
   semua laluan gagal (utama, tampal-tarikh, Portal Jana admin). */""")

# ---------- 2. Pemalar versi ----------
s = rep(s, """const ARC_INT32_2_MOD_A = 34; // int32[2] kepala main.spl untuk Mod A — nilai seller asal ff42 (d0ec: 6; templat kosong: 289; maksud belum diketahui — FORMAT.md §13)""",
        """const ARC_INT32_2_MOD_A = 34; // int32[2] kepala main.spl untuk Mod A — nilai seller asal ff42 (d0ec: 6; templat kosong: 289; maksud belum diketahui — FORMAT.md §13)
const ARC_VERSI = "1.2.2"; // versi app — dipaparkan + ditulis dalam Laporan Ralat
const ARC_CACHE = "arc-relief-v1-2-2"; // nama cache PWA (mesti sepadan dengan sw.js)""")

# ---------- 3. CSS laporan ----------
s = rep(s, """.bukti td.mono,.mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;word-break:break-all}""",
        """.bukti td.mono,.mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;word-break:break-all}
  .laporan-ralat{margin-top:10px;border:1px solid #f59e0b;border-radius:10px;padding:10px;background:#fffbeb}
  .laporan-ralat summary{cursor:pointer;font-weight:800;color:#92400e}
  .laporan-ralat pre{max-height:320px;overflow:auto;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;background:#fff;border:1px solid var(--garis);border-radius:8px;padding:10px;margin:10px 0}
  .laporan-ralat .butang{margin-right:8px;margin-bottom:4px}""")

# ---------- 4. Fungsi laporan (selepas arcTunjukStatus) ----------
s = rep(s, """function arcTunjukStatus(el, jenis, mesej){
  el.className=jenis; el.innerHTML=mesej;
}""",
        """function arcTunjukStatus(el, jenis, mesej){
  el.className=jenis; el.innerHTML=mesej;
}

/* ================= v1.2.2: Laporan Ralat / Diagnostik ================= */
/* arcBinaLaporanRalat — fungsi TULEN (tiada DOM, tiada clipboard, segerak —
   arcSha256Hex juga segerak), jadi boleh diuji tanpa pelayar.
   Laporan hanya mengandungi nama fail, saiz, SHA-256, kiraan penanda dan
   nilai label — TIDAK PERNAH kandungan bait fail, kata laluan atau data
   peribadi. Pengguna salin laporan ini + fail app kepada AI, dan AI terus
   tahu apa yang perlu dibaiki (tanpa fail .roz asal, AI masih boleh
   mendiagnosis dari kiraan; fail .roz asal hanya diperlukan untuk
   mengesahkan pembaikan). */
function arcLoloskHtml(teks){
  return String(teks).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
function arcTeksSelamat(teks){
  // Untuk laporan: baris baharu jadi ruang (kekalkan satu baris), aksara
  // kawalan jadi "?". Tanda baca Unicode (cth “ ”) DIKEKALKAN supaya mesej
  // ralat penuh kekal sama seperti yang dipaparkan app.
  return String(teks).replace(/[\\r\\n]+/g," ").replace(/[\\x00-\\x1F\\x7F]/g,"?");
}
function arcFormatTarikhMasa(d){
  const p=(n)=>String(n).padStart(2,"0");
  return d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear()+" "+p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds());
}
function arcKiraGuruTeks(bait){
  // Kira penanda "GURU <TEKS>;" (cth "GURU SMKJ;" x81) + 3 contoh TEKS pertama.
  // Disahkan empirik pada 3 fail: SK SELAMA 0, Jitra 81 ("SMKJ"), Jun 0 —
  // tiada positif palsu. Kepala rekod (01 00 00 00 selepas ";") disemak
  // sebagai pengesahan tambahan.
  const contoh=[]; let kira=0;
  for(const j of arcCariSemua(bait, arcBaitCorak("GURU "))){
    let k=j+5, teks="";
    while(k<bait.length && bait[k]!==0x3B && teks.length<30){ teks+=String.fromCharCode(bait[k]); k++; }
    if(k>=bait.length || bait[k]!==0x3B) continue;
    if(!/^[A-Za-z0-9 .'\\-\\/]{2,30}$/.test(teks)) continue;
    if(!(k+4<bait.length && bait[k+1]===0x01 && bait[k+2]===0x00 && bait[k+3]===0x00 && bait[k+4]===0x00)) continue;
    kira++;
    if(contoh.length<3 && contoh.indexOf(teks)<0) contoh.push(teks);
  }
  return {kira:kira, contoh:contoh};
}
function arcPetunjukRalat(k){
  const p=[];
  if(!k.roz && !k.spl){ p.push("Tiada fail dibaca — pilih fail dahulu sebelum jana."); return p; }
  if(k.roz){
    if(k.roz.length<1000) p.push("Fail terlalu kecil ("+k.roz.length+" bait) untuk menjadi .roz aSc yang sah — fail mungkin rosak, salah format, atau bukan fail .roz.");
    if(k.kira1166===0 && k.kira1167===0) p.push("Tiada penanda #1166 (sekolah) dan #1167 (tahun) — fail ini hampir pasti BUKAN fail .roz aSc.");
    else{
      if(k.kira1167===0) p.push("Penanda tahun #1167 tidak dijumpai — fail rosak atau bukan .roz aSc.");
      if(k.kira1166===0) p.push("Penanda sekolah #1166 tidak dijumpai — fail rosak atau bukan .roz aSc.");
    }
    if(k.labelTahun!==null && k.labelTahun!==undefined && !/^\\d{4}$/.test(k.labelTahun) && !/^(\\d{4})([\\/\\-])\\d{4}$/.test(k.labelTahun)) p.push("Label tahun \\""+k.labelTahun+"\\" bukan format 4 digit (cth \\"2026\\") atau sesi (cth \\"2026/2027\\") — parser tidak dapat tentukan tahun data.");
    if(k.kiraGuru===0) p.push("Tiada penanda guru (\\"GURU;\\" atau \\"GURU <NAMA>;\\" — cth \\"GURU SMKJ;\\") — fail mungkin guna format penanda guru yang app belum kenal, atau fail rosak.");
    if(k.kiraKelas===0) p.push("Tiada penanda kelas #3956 — fail mungkin guna format kelas yang app belum kenal, atau fail rosak.");
    if(k.kiraSubjek===0) p.push("Tiada penanda subjek #3375 — fail mungkin guna format subjek yang app belum kenal, atau fail rosak.");
    if(k.data && k.data.guru && k.data.guru.length===0) p.push("Fail .roz ini tiada guru (0 guru dihurai) — aSc menolak main.spl tanpa guru (\\"substitution data were damaged\\" — disahkan 7/12/2026); tetapkan guru dalam aSc dahulu, kemudian eksport .roz baharu.");
  }
  if(k.spl){
    if(k.spl.length<36) p.push("Fail main.spl terlalu kecil (kurang 36 bait) — bukan main.spl yang sah.");
    else{
      const dv=new DataView(k.spl.buffer, k.spl.byteOffset, k.spl.byteLength);
      if(dv.getInt32(0,true)!==149 || dv.getInt32(4,true)!==365) p.push("Kepala main.spl bukan 149/365 — fail ini bukan main.spl aSc yang sah.");
      if(dv.getInt32(20,true)===1 && dv.getInt32(24,true)===1 && dv.getInt32(28,true)===1993) p.push("Tarikh 1/1/1993 ialah tarikh lalai templat kosong aSc — muat naik main.spl yang sudah berfungsi, bukan templat kosong.");
    }
  }
  if(/1993/.test(k.mesejRalat||"") && !p.some((x)=>x.indexOf("1993")>=0)) p.push("Ralat menyebut tahun 1993 — tarikh lalai templat kosong aSc; guna fail yang sudah berfungsi.");
  return p;
}
function arcBinaLaporanRalat(o){
  o=o||{};
  const namaFail=arcTeksSelamat(o.namaFail||"tiada");
  let roz=o.rozBait||null, spl=o.splBait||null;
  if(roz && !(roz instanceof Uint8Array)) roz=new Uint8Array(roz);
  if(spl && !(spl instanceof Uint8Array)) spl=new Uint8Array(spl);
  const langkah=o.langkah||"tidak dinyatakan";
  const fungsi=o.fungsi||"tidak dinyatakan";
  const ralat=o.ralat;
  const mesejRalat=arcTeksSelamat(ralat ? (ralat.message||String(ralat)) : "tidak dinyatakan");
  const data=o.dataSepara||null;
  const g=[];
  g.push("LAPORAN RALAT — Penukar Relief aSc");
  g.push("Versi app: v"+ARC_VERSI+" (cache PWA: "+ARC_CACHE+")");
  g.push("Tarikh/masa laporan: "+arcFormatTarikhMasa(new Date())+" (waktu tempatan peranti)");
  g.push("");
  g.push("== Langkah yang gagal ==");
  g.push("Langkah: "+langkah);
  g.push("Fungsi: "+fungsi);
  g.push("Mesej ralat penuh: "+mesejRalat);
  g.push("");
  g.push("== Fail ==");
  g.push("Nama fail: "+namaFail);
  if(!roz && !spl) g.push("Fail: tiada — ralat berlaku sebelum fail sempat dibaca.");
  if(roz){
    g.push("Fail .roz: "+roz.length+" bait");
    g.push("SHA-256 .roz: "+arcSha256Hex(roz));
  }
  if(spl){
    g.push("Fail main.spl: "+spl.length+" bait");
    g.push("SHA-256 main.spl: "+arcSha256Hex(spl));
    if(spl.length>=36){
      const dv=new DataView(spl.buffer, spl.byteOffset, spl.byteLength);
      g.push("Kepala main.spl: "+dv.getInt32(0,true)+" / "+dv.getInt32(4,true)+" (jangkaan 149 / 365)");
      g.push("Tarikh dalam main.spl: "+dv.getInt32(20,true)+"/"+dv.getInt32(24,true)+"/"+dv.getInt32(28,true));
    } else g.push("Kepala main.spl: tidak dapat dibaca (fail kurang 36 bait).");
  }
  let labelTahun=null, kira1166=0, kira1167=0, kiraGuru=0, kiraKelas=0, kiraSubjek=0;
  if(roz){
    g.push("");
    g.push("== Nilai mentah yang sempat dibaca (.roz) ==");
    const j1167=arcCariSemua(roz, arcBaitCorak("#1167"));
    const j1166=arcCariSemua(roz, arcBaitCorak("#1166"));
    kira1167=j1167.length; kira1166=j1166.length;
    if(j1167.length===1){
      const j=j1167[0], n=roz[j+5];
      if(j+6+n<=roz.length){ labelTahun=arcTeksSelamat(arcBaitKeTeks(roz, j+6, n)); g.push("Label tahun #1167: offset "+(j+6)+", bait panjang = "+n+", teks mentah = \\""+labelTahun+"\\""); }
      else g.push("Label tahun #1167: offset "+(j+6)+", bait panjang = "+n+" — TIDAK DAPAT DIBACA (melebihi hujung fail).");
    } else g.push("Label tahun #1167: "+(j1167.length===0 ? "tidak dijumpai" : "dijumpai "+j1167.length+" kali — sepatutnya tepat 1 kali"));
    if(j1166.length===1){
      const j=j1166[0], n=roz[j+5];
      if(j+6+n<=roz.length) g.push("Nama sekolah #1166: offset "+(j+6)+", bait panjang = "+n+", teks mentah = \\""+arcTeksSelamat(arcBaitKeTeks(roz, j+6, n))+"\\"");
      else g.push("Nama sekolah #1166: offset "+(j+6)+", bait panjang = "+n+" — TIDAK DAPAT DIBACA (melebihi hujung fail).");
    } else g.push("Nama sekolah #1166: "+(j1166.length===0 ? "tidak dijumpai" : "dijumpai "+j1166.length+" kali — sepatutnya tepat 1 kali"));
    g.push("");
    g.push("== Kiraan penanda yang diimbas (.roz) ==");
    const kira=(t)=>arcCariSemua(roz, arcBaitCorak(t)).length;
    const gt=arcKiraGuruTeks(roz);
    kiraGuru=kira("GURU;")+gt.kira; kiraKelas=kira("#3956"); kiraSubjek=kira("#3375");
    g.push("#1167 (tahun): "+kira1167);
    g.push("#1166 (sekolah): "+kira1166);
    g.push("GURU; (penanda guru lama): "+kira("GURU;"));
    g.push("GURU <TEKS>; (penanda guru + nama pendek): "+gt.kira+(gt.contoh.length ? " — contoh TEKS: "+gt.contoh.map((x)=>"\\""+x+"\\"").join(", ") : ""));
    g.push("#3375 (subjek): "+kiraSubjek);
    g.push("#3956 (kelas): "+kiraKelas);
    g.push("3| (rekod bilik): "+kira("3|"));
    g.push("KELAS;: "+kira("KELAS;"));
    g.push(" - KELAS; (nama pendek lama): "+kira(" - KELAS;"));
    g.push("CLASSTT (kelas): "+kira("CLASSTT"));
    g.push("");
    g.push("== Kiraan hurai ==");
    if(data){
      if(data.guru||data.subjek||data.kelas||data.bilik) g.push("Guru: "+(data.guru?data.guru.length:"—")+" • Subjek: "+(data.subjek?data.subjek.length:"—")+" • Kelas: "+(data.kelas?data.kelas.length:"—")+" • Bilik: "+(data.bilik?data.bilik.length:"—"));
      else g.push("Kiraan guru/subjek/kelas/bilik: tidak sempat dihurai.");
      if(data.sekolah) g.push("Sekolah (dari hurai): "+arcTeksSelamat(data.sekolah));
      if(data.tahun) g.push("Tahun (dari hurai): "+arcTeksSelamat(data.tahun)+(data.tahunLabel && data.tahunLabel!==data.tahun ? " (label mentah: \\""+arcTeksSelamat(data.tahunLabel)+"\\")" : ""));
      if(data.namaPendek) g.push("Nama pendek (dari hurai): "+arcTeksSelamat(data.namaPendek));
    } else g.push("Tiada kiraan hurai — fail gagal dihurai sebelum sempat dikira.");
  }
  g.push("");
  g.push("== Petunjuk automatik ==");
  const petunjuk=arcPetunjukRalat({roz:roz, spl:spl, labelTahun:labelTahun, kiraGuru:kiraGuru, kiraKelas:kiraKelas, kiraSubjek:kiraSubjek, kira1166:kira1166, kira1167:kira1167, data:data, mesejRalat:mesejRalat});
  if(petunjuk.length===0) g.push("- Tiada petunjuk automatik yang sepadan — sertakan laporan ini bersama fail .roz asal kepada AI untuk siasatan lanjut.");
  else for(const p of petunjuk) g.push("- "+p);
  g.push("");
  g.push("== Nota privasi ==");
  g.push("Laporan ini TIDAK mengandungi kandungan bait fail, kata laluan atau data peribadi — hanya nama fail, saiz, SHA-256, kiraan penanda dan nilai label. Untuk pembaikan penuh, AI mungkin masih perlukan fail .roz asal untuk mengesahkan pembaikan.");
  return g.join("\\n");
}
function arcLaporanRalatHtml(laporan){
  return "<details class=\\"laporan-ralat\\"><summary>Lihat Laporan Ralat</summary>"
    +"<pre class=\\"laporan-ralat-teks\\">"+arcLoloskHtml(laporan)+"</pre>"
    +"<p><button class=\\"butang kecil\\" type=\\"button\\" data-arc-salin-laporan>📋 Salin Laporan</button> "
    +"<button class=\\"butang kecil kedua\\" type=\\"button\\" data-arc-muat-laporan>⬇ Muat Turun Laporan (.txt)</button></p></details>";
}
function arcTunjukRalatDenganLaporan(el, mesej, konteks){
  let laporan="";
  try{ laporan=arcBinaLaporanRalat(konteks||{}); }catch(e){ laporan=""; }
  el.className="ralat";
  el.innerHTML=mesej+(laporan ? arcLaporanRalatHtml(laporan) : "");
}
async function arcSalinTeks(teks){
  if(window.navigator && navigator.clipboard && navigator.clipboard.writeText){
    try{ await navigator.clipboard.writeText(teks); return true; }catch(e){}
  }
  const ta=document.createElement("textarea");
  ta.value=teks; ta.style.position="fixed"; ta.style.opacity="0";
  document.body.appendChild(ta); ta.select();
  let ok=false;
  try{ ok=document.execCommand("copy"); }catch(e){}
  ta.remove();
  return ok;
}
function arcNamaFailLaporan(){
  const d=new Date();
  const p=(n)=>String(n).padStart(2,"0");
  return "Laporan-Ralat-Relief-"+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+"-"+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())+".txt";
}
document.addEventListener("click", (ev)=>{
  const btn=ev.target && ev.target.closest ? (ev.target.closest("[data-arc-salin-laporan]") || ev.target.closest("[data-arc-muat-laporan]")) : null;
  if(!btn) return;
  const det=btn.closest("details");
  const pre=det ? det.querySelector("pre.laporan-ralat-teks") : null;
  const teks=pre ? pre.textContent : "";
  if(!teks) return;
  if(btn.hasAttribute("data-arc-salin-laporan")){
    arcSalinTeks(teks).then((ok)=>{
      const asal=btn.textContent;
      btn.textContent=ok ? "✓ Laporan disalin" : "✗ Gagal salin — pilih teks dalam laporan dan salin manual";
      setTimeout(()=>{ btn.textContent=asal; }, 2500);
    });
  } else {
    try{
      const bait=new Uint8Array(teks.length);
      for(let i=0;i<teks.length;i++) bait[i]=teks.charCodeAt(i)&0xFF;
      arcMuatTurun(arcNamaFailLaporan(), bait, "text/plain;charset=utf-8");
    }catch(e){}
  }
});""")

# ---------- 5. Aliran utama: nama fail + laporan ----------
s = rep(s, "let arcRozUtama=null, arcDataRozUtama=null, arcHasilRoz=null;",
        "let arcRozUtama=null, arcDataRozUtama=null, arcHasilRoz=null, arcNamaRozUtama=\"\";")
s = rep(s, """    try{
      const b=await arcBacaFailSebagaiBait(f);
      const data=arcHuraiRoz(b);
      arcRozUtama=b; arcDataRozUtama=data;""",
        """    let b=null;
    try{
      b=await arcBacaFailSebagaiBait(f);
      const data=arcHuraiRoz(b);
      arcRozUtama=b; arcDataRozUtama=data; arcNamaRozUtama=f.name||"fail.roz";""")
s = rep(s, """        try{ arcSemakAdaGuru(data); }catch(e){ arcTunjukStatus(amaran, "ralat", e.message); }""",
        """        try{ arcSemakAdaGuru(data); }catch(e){ arcTunjukRalatDenganLaporan(amaran, e.message, {namaFail:arcNamaRozUtama, rozBait:b, langkah:"hurai .roz", fungsi:"arcSemakAdaGuru", ralat:e, dataSepara:data}); }""")
s = rep(s, """    }catch(e){ arcRozUtama=null; arcDataRozUtama=null; info.classList.add("sembunyi"); btnJana.disabled=true; arcTunjukStatus(amaran, "ralat", e.message); }""",
        """    }catch(e){ arcRozUtama=null; arcDataRozUtama=null; info.classList.add("sembunyi"); btnJana.disabled=true; arcTunjukRalatDenganLaporan(amaran, e.message, {namaFail:f.name||"fail.roz", rozBait:b, langkah:"hurai .roz", fungsi:"arcHuraiRoz", ralat:e, dataSepara:null}); }""")
s = rep(s, """    }catch(e){ arcTunjukStatus(bukti, "ralat", "<b>DIBATALKAN / DISEKAT:</b> "+e.message+" Tiada fail diserahkan."); }""",
        """    }catch(e){ arcTunjukRalatDenganLaporan(bukti, "<b>DIBATALKAN / DISEKAT:</b> "+e.message+" Tiada fail diserahkan.", {namaFail:arcNamaRozUtama||"tiada", rozBait:arcRozUtama, langkah:"jana main.spl + .rox dari .roz", fungsi:"arcJanaDariRoz", ralat:e, dataSepara:arcDataRozUtama}); }""")
s = rep(s, """      arcTunjukStatus(status, "berjaya", "ZIP dimuat turun: main.spl + "+arcHasilRoz.namaRox+" (Mod "+arcHasilRoz.mod+").");
    }catch(e){ arcTunjukStatus(status, "ralat", e.message); }""",
        """      arcTunjukStatus(status, "berjaya", "ZIP dimuat turun: main.spl + "+arcHasilRoz.namaRox+" (Mod "+arcHasilRoz.mod+").");
    }catch(e){ arcTunjukRalatDenganLaporan(status, e.message, {namaFail:arcNamaRozUtama||"tiada", rozBait:arcRozUtama, langkah:"jana ZIP", fungsi:"arcBinaZip", ralat:e, dataSepara:arcDataRozUtama}); }""")

# ---------- 6. Laluan tampal-tarikh ----------
s = rep(s, """let arcSplAsal=null, arcSplNama="main.spl", arcRozBait=null, arcRozInfo=null, arcHasilSpl=null, arcHasilRox=null, arcNamaRoxHasil="";""",
        """let arcSplAsal=null, arcSplNama="main.spl", arcRozBait=null, arcRozInfo=null, arcHasilSpl=null, arcHasilRox=null, arcNamaRoxHasil="", arcNamaRozTerus="";""")
s = rep(s, """    try{
      const b=await arcBacaFailSebagaiBait(f);
      const s=arcSahkanSpl(b);
      if(!s.ok) throw new Error(s.sebab);
      arcSplAsal=b; arcSplNama=f.name||"main.spl";
      tunjukSpl(); kemasButang();
    }catch(e){
      arcSplAsal=null; infoSpl.classList.add("sembunyi"); kemasButang();
      arcTunjukStatus(amaran, "ralat", e.message);
    }""",
        """    let b=null;
    try{
      b=await arcBacaFailSebagaiBait(f);
      const s=arcSahkanSpl(b);
      if(!s.ok) throw new Error(s.sebab);
      arcSplAsal=b; arcSplNama=f.name||"main.spl";
      tunjukSpl(); kemasButang();
    }catch(e){
      arcSplAsal=null; infoSpl.classList.add("sembunyi"); kemasButang();
      arcTunjukRalatDenganLaporan(amaran, e.message, {namaFail:f.name||"main.spl", splBait:b, langkah:"sahkan main.spl", fungsi:"arcSahkanSpl", ralat:e});
    }""")
s = rep(s, """    try{
      const b=await arcBacaFailSebagaiBait(f);
      arcRozInfo=arcBacaInfoRoz(b); arcRozBait=b;""",
        """    let b=null;
    try{
      b=await arcBacaFailSebagaiBait(f);
      arcRozInfo=arcBacaInfoRoz(b); arcRozBait=b; arcNamaRozTerus=f.name||"fail.roz";""")
s = rep(s, """    }catch(e){
      arcRozBait=null; arcRozInfo=null; infoRoz.classList.add("sembunyi");
      arcTunjukStatus(amaran, "ralat", e.message);
    }""",
        """    }catch(e){
      arcRozBait=null; arcRozInfo=null; infoRoz.classList.add("sembunyi");
      arcTunjukRalatDenganLaporan(amaran, e.message, {namaFail:f.name||"fail.roz", rozBait:b, langkah:"baca maklumat .roz", fungsi:"arcBacaInfoRoz", ralat:e});
    }""")
s = rep(s, """    if(arcRozInfo.sekolah!==ARC_SEKOLAH_SK_SELAMA){
      arcTunjukStatus(amaran, "ralat", "Templat ini HANYA untuk SK SELAMA. Fail .roz anda ialah “"+arcRozInfo.sekolah+"” — sila muat naik main.spl sekolah anda sendiri.");
      return;
    }""",
        """    if(arcRozInfo.sekolah!==ARC_SEKOLAH_SK_SELAMA){
      arcTunjukRalatDenganLaporan(amaran, "Templat ini HANYA untuk SK SELAMA. Fail .roz anda ialah “"+arcRozInfo.sekolah+"” — sila muat naik main.spl sekolah anda sendiri.", {namaFail:arcNamaRozTerus||"fail.roz", rozBait:arcRozBait, langkah:"semak templat SK SELAMA", fungsi:"arcBacaInfoRoz", ralat:new Error("Templat ini HANYA untuk SK SELAMA. Fail .roz anda ialah “"+arcRozInfo.sekolah+"” — sila muat naik main.spl sekolah anda sendiri."), dataSepara:arcRozInfo});
      return;
    }""")
s = rep(s, """    if(arcSha256Hex(b)!==ARC_TEMPLAT_SK_SELAMA_SHA){
      arcTunjukStatus(amaran, "ralat", "Semakan gagal: templat SK SELAMA dalam app tidak sepadan dengan fail yang disahkan. Jangan teruskan — laporkan pepijat ini.");
      return;
    }""",
        """    if(arcSha256Hex(b)!==ARC_TEMPLAT_SK_SELAMA_SHA){
      arcTunjukRalatDenganLaporan(amaran, "Semakan gagal: templat SK SELAMA dalam app tidak sepadan dengan fail yang disahkan. Jangan teruskan — laporkan pepijat ini.", {namaFail:arcNamaRozTerus||"fail.roz", rozBait:arcRozBait, langkah:"semak templat SK SELAMA", fungsi:"arcSha256Hex", ralat:new Error("Semakan gagal: templat SK SELAMA dalam app tidak sepadan dengan fail yang disahkan. Jangan teruskan — laporkan pepijat ini."), dataSepara:arcRozInfo});
      return;
    }""")
s = rep(s, """    }catch(e){
      arcTunjukStatus(bukti, "ralat", "<b>DIBATALKAN:</b> "+e.message+" Tiada fail diserahkan.");
    }""",
        """    }catch(e){
      arcTunjukRalatDenganLaporan(bukti, "<b>DIBATALKAN:</b> "+e.message+" Tiada fail diserahkan.", {namaFail:arcSplNama, splBait:arcSplAsal, rozBait:arcRozBait, langkah:"tampal tarikh pada main.spl", fungsi:"arcTampalTarikhSpl", ralat:e, dataSepara:arcRozInfo});
    }""")
s = rep(s, """        arcTunjukStatus(status, "berjaya", "main.spl dimuat turun: "+arcSplNama+" ("+arcFormatTarikh(arcHasilSpl.lama)+" → "+arcFormatTarikh(arcHasilSpl.baru)+").");
      }
    }catch(e){ arcTunjukStatus(status, "ralat", e.message); }""",
        """        arcTunjukStatus(status, "berjaya", "main.spl dimuat turun: "+arcSplNama+" ("+arcFormatTarikh(arcHasilSpl.lama)+" → "+arcFormatTarikh(arcHasilSpl.baru)+").");
      }
    }catch(e){ arcTunjukRalatDenganLaporan(status, e.message, {namaFail:arcSplNama, splBait:arcHasilSpl?arcHasilSpl.spl:null, rozBait:arcRozBait, langkah:"jana ZIP / muat turun hasil", fungsi:"arcBinaZip", ralat:e, dataSepara:arcRozInfo}); }""")

# ---------- 7. Portal: hantar permohonan ----------
s = rep(s, """    if(!kod || !pendek || !rozPortal){ arcTunjukStatus(el, "ralat", "Kod sekolah, nama pendek dan fail .roz diperlukan."); return; }
    try{ const dataPortal=arcHuraiRoz(rozPortal); arcSemakAdaGuru(dataPortal); }catch(e){ arcTunjukStatus(el, "ralat", e.message); return; }""",
        """    if(!kod || !pendek || !rozPortal){ arcTunjukRalatDenganLaporan(el, "Kod sekolah, nama pendek dan fail .roz diperlukan.", {namaFail:namaFail, rozBait:rozPortal, langkah:"hantar permohonan (Portal)", fungsi:"arcPanggilBackend", ralat:new Error("Kod sekolah, nama pendek dan fail .roz diperlukan.")}); return; }
    try{ const dataPortal=arcHuraiRoz(rozPortal); arcSemakAdaGuru(dataPortal); }catch(e){ arcTunjukRalatDenganLaporan(el, e.message, {namaFail:namaFail, rozBait:rozPortal, langkah:"hurai .roz (Portal: hantar permohonan)", fungsi:"arcHuraiRoz", ralat:e}); return; }""")
s = rep(s, """    else arcTunjukStatus(el, "ralat", j.ralat||"Gagal hantar.");""",
        """    else arcTunjukRalatDenganLaporan(el, j.ralat||"Gagal hantar.", {namaFail:namaFail, rozBait:rozPortal, langkah:"hantar permohonan (Portal)", fungsi:"arcPanggilBackend", ralat:new Error(j.ralat||"Gagal hantar.")});""")

# ---------- 8. Portal: arcBukaJanaAdmin ----------
s = rep(s, """  try{
    const ambil=await arcPanggilBackend("getRoz", {pin:arcPinSemasa(), id:r.id});
    if(!ambil.ok) throw new Error(ambil.ralat||"Gagal ambil fail .roz permohonan.");
    const roz=arcB64KeBait(ambil.rozB64);""",
        """  let roz=null;
  try{
    const ambil=await arcPanggilBackend("getRoz", {pin:arcPinSemasa(), id:r.id});
    if(!ambil.ok) throw new Error(ambil.ralat||"Gagal ambil fail .roz permohonan.");
    roz=arcB64KeBait(ambil.rozB64);""")
s = rep(s, """      infoEl.textContent="Fail .roz permohonan ini tiada guru ("+data.guru.length+" guru, "+data.subjek.length+" subjek, "+data.kelas.length+" kelas, "+data.bilik.length+" bilik) — "+data.sekolah+" ("+data.tahun+"). "+e.message;""",
        """      arcTunjukRalatDenganLaporan(infoEl, "Fail .roz permohonan ini tiada guru ("+data.guru.length+" guru, "+data.subjek.length+" subjek, "+data.kelas.length+" kelas, "+data.bilik.length+" bilik) — "+data.sekolah+" ("+data.tahun+"). "+e.message, {namaFail:r.namaFail||"fail.roz", rozBait:roz, langkah:"semak guru (Portal: Jana admin)", fungsi:"arcSemakAdaGuru", ralat:e, dataSepara:data});""")
s = rep(s, """  }catch(e){
    infoEl.textContent="Gagal hurai fail .roz permohonan: "+e.message;
  }""",
        """  }catch(e){
    arcTunjukRalatDenganLaporan(infoEl, "Gagal hurai fail .roz permohonan: "+e.message, {namaFail:r.namaFail||"fail.roz", rozBait:roz, langkah:"hurai .roz (Portal: Jana admin)", fungsi:"arcHuraiRoz", ralat:e, dataSepara:null});
  }""")

# ---------- 9. Portal: btnJanaAdmin ----------
s = rep(s, """    if(!arcDipilih){ arcTunjukStatus(el, "ralat", "Pilih satu permohonan dahulu."); return; }
    try{
      const t=arcInputKeTarikhKetat(tarikhMulaAdmin.value);
      if(!t) throw new Error("Tarikh Mula tidak sah.");
      let roz=arcRozDipilih;""",
        """    if(!arcDipilih){ arcTunjukRalatDenganLaporan(el, "Pilih satu permohonan dahulu.", {namaFail:"tiada", rozBait:null, langkah:"Portal: Jana admin", fungsi:"arcJanaDariRoz", ralat:new Error("Pilih satu permohonan dahulu.")}); return; }
    let roz=null, ralatBina="";
    try{
      const t=arcInputKeTarikhKetat(tarikhMulaAdmin.value);
      if(!t) throw new Error("Tarikh Mula tidak sah.");
      roz=arcRozDipilih;""")
s = rep(s, """        if(eBina && eBina.arcKod==="TIADA_GURU") throw eBina; // SEKATAN 0 GURU MUTLAK — jangan cuba sandaran tampal-tarikh""",
        """        if(eBina && eBina.arcKod==="TIADA_GURU") throw eBina; // SEKATAN 0 GURU MUTLAK — jangan cuba sandaran tampal-tarikh
        ralatBina=eBina.message; // v1.2.2: simpan untuk Laporan Ralat""")
s = rep(s, """    }catch(e){ arcTunjukStatus(el, "ralat", "<b>DIBATALKAN:</b> "+e.message); }""",
        """    }catch(e){
      const mesejRalat=e.message+(ralatBina ? " — pembina asal gagal: "+ralatBina : "");
      arcTunjukRalatDenganLaporan(el, "<b>DIBATALKAN:</b> "+e.message, {namaFail:arcDipilih?arcDipilih.namaFail:"tiada", rozBait:arcRozDipilih||roz, langkah:"Portal: Jana admin", fungsi:"arcJanaDariRoz", ralat:new Error(mesejRalat), dataSepara:arcDataRozDipilih});
    }""")

# ---------- 10. Eksport ARC1 ----------
s = rep(s, """  binaZip:arcBinaZip, crc32:arcCrc32, sha256Hex:arcSha256Hex,""",
        """  binaZip:arcBinaZip, crc32:arcCrc32, sha256Hex:arcSha256Hex,
  binaLaporanRalat:arcBinaLaporanRalat, petunjukRalat:arcPetunjukRalat, laporanRalatHtml:arcLaporanRalatHtml, tunjukRalatDenganLaporan:arcTunjukRalatDenganLaporan,
  versiApp:ARC_VERSI, cacheApp:ARC_CACHE,""")

open(P, "w", encoding="utf-8").write(s)
print("OK: patch_v122 selesai, panjang fail:", len(s))
