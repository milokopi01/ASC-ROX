// Penukar Relief aSc v2.0 — Backend Google Apps Script (KOMERSIAL)
// Tab Sheet: _PERMOHONAN_V1 (permohonan + slip) dan "admin key" (PIN Master Admin, sel A1).
// PIN admin TIDAK LAGI hardcode dalam kod — ia dibaca dari tab "admin key" A1.
// Jika tab tiada, ia DICIPTA dan A1 diisi "202020" (seed). Jika bacaan gagal
// atas sebab lain, jatuh-balik kepada PIN_LALAI dan bendera amaran disertakan.
// Deploy: tampal fail ini, jalankan setup() sekali (atau mana-mana tindakan —
// tab "admin key" dicipta automatik), kemudian Deploy > New version pada
// deployment SEDIA ADA (URL Web App kekal sama).
const SPREADSHEET_ID = '1ZWsxN0kXIyEemx2nYk0W8XXg1iI14Ma_5ewPqn31kO8';
const DRIVE_FOLDER_ID = '1ti9s1EuV9GOALTS1VcVmoGS7bno96INT';
const PIN_LALAI = '202020';
const NAMA_TAB = '_PERMOHONAN_V1';
const NAMA_TAB_PIN = 'admin key';
const NAMA_SUBFOLDER_SLIP = 'Slip-Bayaran';
const TAJUK_KOLUM = ['ID', 'TARIKH', 'KOD_SEKOLAH', 'NAMA_PENDEK', 'NAMA_FAIL', 'STATUS', 'TARIKH_MULA', 'TARIKH_AKHIR', 'ID_FAIL_ROZ', 'ID_FAIL_SPL', 'ID_FAIL_ROX', 'SLIP_ID', 'SLIP_NAMA'];
const MIME_SLIP_DIBENARKAN = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
const HAD_ROZ_BAIT = 10 * 1024 * 1024; // 10 MB
const HAD_SLIP_BAIT = 5 * 1024 * 1024; // 5 MB

/* ---------- utiliti ---------- */
function balas(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
function saizB64Anggaran(b64) {
  if (!b64) return 0;
  const s = String(b64).replace(/\s/g, '');
  return Math.floor(s.length * 3 / 4);
}
/* PIN Master Admin — dibaca dari tab "admin key" A1 (sebagai teks, trim).
   Tab tiada -> cipta + seed A1="202020". Bacaan gagal -> jatuh-balik
   PIN_LALAI dengan bendera amaran supaya admin nampak. */
function pinDariSheet() {
  try {
    const hamparan = SpreadsheetApp.openById(SPREADSHEET_ID);
    let tab = hamparan.getSheetByName(NAMA_TAB_PIN);
    if (!tab) {
      tab = hamparan.insertSheet(NAMA_TAB_PIN);
      tab.getRange('A1').setValue(PIN_LALAI);
      tab.getRange('B1').setValue('PIN Master Admin — tukar nilai A1 sahaja');
      return { pin: PIN_LALAI, amaran: '' };
    }
    let nilai = String(tab.getRange('A1').getValue() || '').trim();
    if (!nilai) {
      tab.getRange('A1').setValue(PIN_LALAI);
      if (!String(tab.getRange('B1').getValue() || '').trim()) {
        tab.getRange('B1').setValue('PIN Master Admin — tukar nilai A1 sahaja');
      }
      return { pin: PIN_LALAI, amaran: '' };
    }
    return { pin: nilai, amaran: '' };
  } catch (err) {
    return { pin: PIN_LALAI, amaran: 'PIN dibaca dari nilai lalai kerana tab "admin key" tidak dapat dibaca: ' + err.message };
  }
}
function pinBetul(pin) {
  return String(pin || '') === pinDariSheet().pin;
}
function tulisPinSheet(pinBaru) {
  const hamparan = SpreadsheetApp.openById(SPREADSHEET_ID);
  let tab = hamparan.getSheetByName(NAMA_TAB_PIN);
  if (!tab) {
    tab = hamparan.insertSheet(NAMA_TAB_PIN);
    tab.getRange('B1').setValue('PIN Master Admin — tukar nilai A1 sahaja');
  }
  tab.getRange('A1').setValue(pinBaru);
}
/* Fungsi setup manual — jalankan sekali dari editor Apps Script
   (pilih setup > Run). Juga dipanggil automatik oleh pinDariSheet. */
function setup() {
  const p = pinDariSheet();
  const tab = bukaTab();
  return 'Tab "admin key" OK (PIN: ' + (p.amaran ? 'LALAI ' + PIN_LALAI : 'dari sheet') + '). Tab ' + NAMA_TAB + ' OK (' + tab.getLastRow() + ' baris).';
}
function bukaTab() {
  const hamparan = SpreadsheetApp.openById(SPREADSHEET_ID);
  let tab = hamparan.getSheetByName(NAMA_TAB);
  if (!tab) {
    tab = hamparan.insertSheet(NAMA_TAB);
    tab.getRange(1, 1, 1, TAJUK_KOLUM.length).setValues([TAJUK_KOLUM]);
  } else if (tab.getLastRow() === 0) {
    tab.getRange(1, 1, 1, TAJUK_KOLUM.length).setValues([TAJUK_KOLUM]);
  }
  return tab;
}
function cariBarisId(tab, id) {
  const data = tab.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) return i + 1; // nombor baris (1-berasaskan)
  }
  return -1;
}
function barisKeRekod(baris) {
  const r = {};
  TAJUK_KOLUM.forEach((kunci, i) => { r[kunci] = (i < baris.length && baris[i] !== undefined && baris[i] !== null) ? baris[i] : ''; });
  return {
    id: r.ID, tarikh: r.TARIKH, kod: r.KOD_SEKOLAH, namaPendek: r.NAMA_PENDEK,
    namaFail: r.NAMA_FAIL, status: r.STATUS,
    tarikhMula: r.TARIKH_MULA, tarikhAkhir: r.TARIKH_AKHIR,
    idFailRoz: r.ID_FAIL_ROZ, idFailSpl: r.ID_FAIL_SPL, idFailRox: r.ID_FAIL_ROX,
    slipId: r.SLIP_ID, slipNama: r.SLIP_NAMA, adaSlip: !!r.SLIP_ID
  };
}
function simpanKeDrive(namaFail, mime, baitBase64) {
  const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  const blob = Utilities.newBlob(Utilities.base64Decode(baitBase64), mime, namaFail);
  return folder.createFile(blob).getId();
}
function bukaSubfolderSlip() {
  const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  const cari = folder.getFoldersByName(NAMA_SUBFOLDER_SLIP);
  if (cari.hasNext()) return cari.next();
  return folder.createFolder(NAMA_SUBFOLDER_SLIP);
}
function simpanSlipKeDrive(namaFail, mime, baitBase64) {
  const folder = bukaSubfolderSlip();
  const blob = Utilities.newBlob(Utilities.base64Decode(baitBase64), mime, namaFail);
  return folder.createFile(blob).getId(); // privat — tiada perkongsian awam
}
function bacaDriveBase64(idFail) {
  const fail = DriveApp.getFileById(idFail);
  return Utilities.base64Encode(fail.getBlob().getBytes());
}
function bacaFailDrive(idFail) {
  const fail = DriveApp.getFileById(idFail);
  const blob = fail.getBlob();
  return { b64: Utilities.base64Encode(blob.getBytes()), nama: fail.getName(), mime: blob.getContentType() };
}
function padamDriveSenyap(idFail) {
  try { if (idFail) DriveApp.getFileById(idFail).setTrashed(true); } catch (e) {}
}
function tarikhHariIni() {
  const t = new Date();
  return Utilities.formatDate(t, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}
function janaId() {
  return 'ARC1-' + Utilities.getUuid().slice(0, 8).toUpperCase();
}

/* ---------- pintu masuk ---------- */
function doGet(e) {
  return balas({ ok: true, app: 'Penukar Relief aSc v2.0', mod: 'live', versi: 'v2.0' });
}
function doPost(e) {
  try {
    const badan = JSON.parse(e.postData.contents);
    const tindakan = badan.tindakan;
    if (tindakan === 'ping') return tindakanPing();
    if (tindakan === 'submit') return tindakanSubmit(badan);
    if (tindakan === 'listAll') return tindakanListAll(badan);
    if (tindakan === 'listSaya') return tindakanListSaya(badan);
    if (tindakan === 'getRoz') return tindakanGetRoz(badan);
    if (tindakan === 'getSlip') return tindakanGetSlip(badan);
    if (tindakan === 'uploadHasil') return tindakanUploadHasil(badan);
    if (tindakan === 'ambilHasil') return tindakanAmbilHasil(badan);
    if (tindakan === 'deleteSubmission') return tindakanDeleteSubmission(badan);
    if (tindakan === 'tukarPin') return tindakanTukarPin(badan);
    return balas({ ok: false, ralat: 'Tindakan tidak dikenali: ' + tindakan });
  } catch (err) {
    return balas({ ok: false, ralat: 'Ralat server: ' + err.message });
  }
}

/* ---------- tindakan ---------- */
function tindakanPing() {
  const p = pinDariSheet();
  return balas({ ok: true, mod: 'live', versi: 'v2.0', pinAmaran: p.amaran || '' });
}
function tindakanSubmit(badan) {
  const kod = String(badan.kod || '').trim().toUpperCase();
  const namaPendek = String(badan.namaPendek || '').trim().toUpperCase();
  const namaFail = String(badan.namaFail || 'fail.roz');
  if (!kod || !namaPendek || !badan.rozB64) {
    return balas({ ok: false, ralat: 'Kod sekolah, nama pendek dan fail .roz diperlukan.' });
  }
  if (saizB64Anggaran(badan.rozB64) > HAD_ROZ_BAIT) {
    return balas({ ok: false, ralat: 'Fail .roz melebihi had 10 MB.' });
  }
  if (!badan.slipB64 || !badan.slipNama) {
    return balas({ ok: false, ralat: 'Slip pembayaran diperlukan — muat naik slip (gambar atau PDF).' });
  }
  const slipMime = String(badan.slipMime || '');
  if (MIME_SLIP_DIBENARKAN.indexOf(slipMime) < 0) {
    return balas({ ok: false, ralat: 'Slip mesti gambar (JPEG/PNG/GIF/WebP) atau PDF.' });
  }
  if (saizB64Anggaran(badan.slipB64) > HAD_SLIP_BAIT) {
    return balas({ ok: false, ralat: 'Slip melebihi had 5 MB.' });
  }
  const id = janaId();
  const idFailRoz = simpanKeDrive(id + '_' + namaFail, 'application/octet-stream', badan.rozB64);
  const idSlip = simpanSlipKeDrive(id + '_' + String(badan.slipNama), slipMime, badan.slipB64);
  const tab = bukaTab();
  tab.appendRow([id, tarikhHariIni(), kod, namaPendek, namaFail, 'Baru', '', '', idFailRoz, '', '', idSlip, String(badan.slipNama)]);
  return balas({ ok: true, id: id });
}
function tindakanListAll(badan) {
  if (!pinBetul(badan.pin)) return balas({ ok: false, ralat: 'PIN salah.' });
  const p = pinDariSheet();
  const tab = bukaTab();
  const data = tab.getDataRange().getValues();
  const senarai = [];
  for (let i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    senarai.push(barisKeRekod(data[i]));
  }
  senarai.reverse(); // terkini dahulu
  return balas({ ok: true, senarai: senarai, pinAmaran: p.amaran || '' });
}
function tindakanListSaya(badan) {
  const kod = String(badan.kod || '').trim().toUpperCase();
  if (!kod) return balas({ ok: false, ralat: 'Kod sekolah diperlukan.' });
  const tab = bukaTab();
  const data = tab.getDataRange().getValues();
  const senarai = [];
  for (let i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    const r = barisKeRekod(data[i]);
    if (String(r.kod).toUpperCase() === kod) senarai.push(r);
  }
  senarai.reverse();
  return balas({ ok: true, senarai: senarai });
}
function tindakanGetRoz(badan) {
  if (!pinBetul(badan.pin)) return balas({ ok: false, ralat: 'PIN salah.' });
  const tab = bukaTab();
  const baris = cariBarisId(tab, badan.id);
  if (baris < 0) return balas({ ok: false, ralat: 'Permohonan tidak dijumpai.' });
  const r = barisKeRekod(tab.getRange(baris, 1, 1, TAJUK_KOLUM.length).getValues()[0]);
  if (!r.idFailRoz) return balas({ ok: false, ralat: 'Fail .roz tiada dalam Drive.' });
  return balas({ ok: true, rozB64: bacaDriveBase64(r.idFailRoz), namaFail: r.namaFail, kod: r.kod, namaPendek: r.namaPendek });
}
function tindakanGetSlip(badan) {
  if (!pinBetul(badan.pin)) return balas({ ok: false, ralat: 'PIN salah.' });
  const tab = bukaTab();
  const baris = cariBarisId(tab, badan.id);
  if (baris < 0) return balas({ ok: false, ralat: 'Permohonan tidak dijumpai.' });
  const r = barisKeRekod(tab.getRange(baris, 1, 1, TAJUK_KOLUM.length).getValues()[0]);
  if (!r.slipId) return balas({ ok: false, ralat: 'Slip tiada dalam Drive.' });
  const slip = bacaFailDrive(r.slipId);
  return balas({ ok: true, slipB64: slip.b64, slipNama: r.slipNama || slip.nama, slipMime: slip.mime });
}
function tindakanUploadHasil(badan) {
  if (!pinBetul(badan.pin)) return balas({ ok: false, ralat: 'PIN salah.' });
  const tab = bukaTab();
  const baris = cariBarisId(tab, badan.id);
  if (baris < 0) return balas({ ok: false, ralat: 'Permohonan tidak dijumpai.' });
  if (!badan.splB64 || !badan.roxB64) return balas({ ok: false, ralat: 'Fail main.spl dan .rox diperlukan.' });
  const namaRox = String(badan.namaRox || 'hasil.rox');
  const idSpl = simpanKeDrive(badan.id + '_main.spl', 'application/octet-stream', badan.splB64);
  const idRox = simpanKeDrive(badan.id + '_' + namaRox, 'application/octet-stream', badan.roxB64);
  // Kolum: 6=STATUS, 7=TARIKH_MULA, 8=TARIKH_AKHIR, 10=ID_FAIL_SPL, 11=ID_FAIL_ROX
  tab.getRange(baris, 6).setValue('Siap');
  tab.getRange(baris, 7).setValue(String(badan.tarikhMula || ''));
  tab.getRange(baris, 8).setValue(String(badan.tarikhAkhir || ''));
  tab.getRange(baris, 10).setValue(idSpl);
  tab.getRange(baris, 11).setValue(idRox);
  return balas({ ok: true });
}
function tindakanAmbilHasil(badan) {
  const tab = bukaTab();
  const baris = cariBarisId(tab, badan.id);
  if (baris < 0) return balas({ ok: false, ralat: 'Permohonan tidak dijumpai.' });
  const r = barisKeRekod(tab.getRange(baris, 1, 1, TAJUK_KOLUM.length).getValues()[0]);
  if (r.status !== 'Siap') return balas({ ok: false, ralat: 'Hasil belum siap.' });
  if (badan.kod && String(r.kod).toUpperCase() !== String(badan.kod).toUpperCase()) {
    return balas({ ok: false, ralat: 'Kod sekolah tidak sepadan.' });
  }
  if (!r.idFailSpl || !r.idFailRox) return balas({ ok: false, ralat: 'Fail hasil tiada dalam Drive.' });
  return balas({ ok: true, splB64: bacaDriveBase64(r.idFailSpl), roxB64: bacaDriveBase64(r.idFailRox), namaPendek: r.namaPendek, tarikhMula: r.tarikhMula });
}
function tindakanDeleteSubmission(badan) {
  if (!pinBetul(badan.pin)) return balas({ ok: false, ralat: 'PIN salah.' });
  const tab = bukaTab();
  const baris = cariBarisId(tab, badan.id);
  if (baris < 0) return balas({ ok: false, ralat: 'Permohonan tidak dijumpai.' });
  const r = barisKeRekod(tab.getRange(baris, 1, 1, TAJUK_KOLUM.length).getValues()[0]);
  tab.deleteRow(baris);
  padamDriveSenyap(r.idFailRoz);
  padamDriveSenyap(r.idFailSpl);
  padamDriveSenyap(r.idFailRox);
  padamDriveSenyap(r.slipId);
  return balas({ ok: true });
}
function tindakanTukarPin(badan) {
  if (!pinBetul(badan.pin)) return balas({ ok: false, ralat: 'PIN lama salah.' });
  const pinBaru = String(badan.pinBaru || '');
  if (!/^\d{6}$/.test(pinBaru)) return balas({ ok: false, ralat: 'PIN baharu mesti 6 digit.' });
  tulisPinSheet(pinBaru);
  return balas({ ok: true });
}
