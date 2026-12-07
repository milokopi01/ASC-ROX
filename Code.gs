/**
 * School Timetable Extension & File Delivery — Backend (Code.gs) v4.3
 * PERCUMA — tiada bayaran / tiada resit.
 */
const SPREADSHEET_ID = '1ZWsxN0kXIyEemx2nYk0W8XXg1iI14Ma_5ewPqn31kO8';
const DRIVE_FOLDER_ID = '1ti9s1EuV9GOALTS1VcVmoGS7bno96INT';
/**
 * CARA DEPLOY (sekali sahaja):
 *  1. Buka https://script.google.com > New project (atau dalam
 *     Sheet di atas: Extensions > Apps Script). Padam kod lama,
 *     tampal fail Code.gs ini sepenuhnya. Simpan.
 *     Sheet dan folder Drive SUDAH ditetapkan pada BARIS 5–6 di
 *     atas (Sheet ID + folder Drive "ASC-ROX") — tidak perlu
 *     buat Sheet baharu.
 *  2. Deploy > New deployment > jenis Web app. Execute as: Me.
 *     Who has access: Anyone (atau Anyone with Google account).
 *  3. Salin URL Web App (/exec) dan tampal pada BARIS 5 index.html
 *     (ganti "" dalam WEB_APP_URL = "").
 *  4. Muat naik index.html + manifest.json + sw.js ke GitHub Pages seperti biasa.
 *
 * PIN admin lalai: 202020 (tukar dalam app: Admin > Settings).
 * PIN disimpan dalam Script Properties (ADMIN_PIN).
 * Fail disimpan dalam folder Drive "ASC-ROX" (ID pada BARIS 6)
 * dan dibuka sebagai "Anyone with the link" supaya guru boleh
 * muat turun. Fail main.spl kosong juga sudah ada dalam folder
 * itu sebagai sandaran.
 */

const SHEET_NAME = 'SUBMISSIONS';
const FOLDER_NAME = 'Extension Jadual Sekolah';
const HEADERS = ['ID', 'Kod Sekolah', 'Nama Pendek', 'Fail ROZ', 'Roz URL', 'Tarikh Hantar', 'Status', 'SPL URL', 'ROX URL', 'Nama ROX', 'Tarikh Siap', 'Tarikh Mula Relief', 'Tarikh Akhir Relief', 'ZIP URL', 'Amaran Templat'];

function getSheet_() {
  const ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sh.setFrozenRows(1);
  } else {
    // Naik taraf helaian lama (11 lajur) ke 13 lajur — tambah
    // kepala 'Tarikh Mula/Akhir Relief' bila belum ada (v4.2).
    const h = sh.getRange(1, 1, 1, HEADERS.length).getValues()[0];
    if (h.join('|') !== HEADERS.join('|')) sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
  return sh;
}

function getFolder_() {
  if (DRIVE_FOLDER_ID) return DriveApp.getFolderById(DRIVE_FOLDER_ID);
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  if (it.hasNext()) return it.next();
  return DriveApp.createFolder(FOLDER_NAME);
}

function getPin_() {
  return PropertiesService.getScriptProperties().getProperty('ADMIN_PIN') || '202020';
}
function checkPin_(pin) {
  if (String(pin || '') !== getPin_()) throw new Error('Wrong PIN');
}
function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function saveFile_(folder, base64, name) {
  const blob = Utilities.newBlob(Utilities.base64Decode(base64), MimeType.BINARY, name);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file;
}
function dlUrl_(file) { return 'https://drive.google.com/uc?export=download&id=' + file.getId(); }

function rowToSub_(r) {
  return {
    id: r[0], code: r[1], shortName: r[2], rozName: r[3], rozUrl: r[4],
    createdAt: r[5] ? new Date(r[5]).getTime() : 0,
    status: r[6] === 'ready' ? 'ready' : 'wait',
    splUrl: r[7] || '', roxUrl: r[8] || '', roxName: r[9] || '',
    readyAt: r[10] ? new Date(r[10]).getTime() : null,
    startDate: r[11] || '', endDate: r[12] || '', zipUrl: r[13] || '',
    templateWarning: r[14] === 'YA',
    files: {}
  };
}

function doGet(e) {
  return out_({ ok: true, app: 'School Timetable Extension & File Delivery', version: 'v4.4' });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const action = body.action || '';
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      if (action === 'ping') return out_({ ok: true });

      if (action === 'submit') {
        const code = String(body.code || '').trim().toUpperCase();
        const shortName = String(body.shortName || '').trim().toUpperCase();
        if (!code) throw new Error('School code is required');
        if (!shortName) throw new Error('Short name is required');
        if (!body.rozBase64) throw new Error('ROZ file is required');
        const id = 'STE-' + new Date().getTime().toString(36).toUpperCase() + Math.floor(Math.random() * 1296).toString(36).toUpperCase();
        const folder = getFolder_();
        const rozFile = saveFile_(folder, body.rozBase64, code + '_' + (body.rozName || 'timetable.roz'));
        const sh = getSheet_();
        sh.appendRow([id, code, shortName, body.rozName || 'timetable.roz', dlUrl_(rozFile), new Date(), 'wait', '', '', '', '', '', '', '']);
        return out_({ ok: true, id: id, rozUrl: dlUrl_(rozFile) });
      }

      if (action === 'listByCode') {
        const code = String(body.code || '').trim().toUpperCase();
        const vals = getSheet_().getDataRange().getValues().slice(1);
        const list = vals.filter(r => String(r[1]).toUpperCase() === code).map(rowToSub_).sort((a, b) => b.createdAt - a.createdAt);
        return out_({ ok: true, submissions: list });
      }

      if (action === 'getRoz') {
        checkPin_(body.pin);
        const vals = getSheet_().getDataRange().getValues();
        for (let i = 1; i < vals.length; i++) {
          if (String(vals[i][0]) === String(body.id)) {
            const url = String(vals[i][4] || '');
            const m = url.match(/[?&]id=([^&]+)/);
            if (!m) throw new Error('Roz file link not found');
            const file = DriveApp.getFileById(m[1]);
            return out_({ ok: true, rozName: String(vals[i][3] || 'timetable.roz'), rozBase64: Utilities.base64Encode(file.getBlob().getBytes()) });
          }
        }
        throw new Error('Submission not found');
      }

      if (action === 'listAll' || action === 'adminPing') {
        checkPin_(body.pin);
        if (action === 'adminPing') return out_({ ok: true });
        const vals = getSheet_().getDataRange().getValues().slice(1);
        const list = vals.map(rowToSub_).sort((a, b) => b.createdAt - a.createdAt);
        return out_({ ok: true, submissions: list });
      }

      if (action === 'uploadAdmin') {
        checkPin_(body.pin);
        if (!body.splBase64) throw new Error('main.spl file is required');
        if (!body.roxBase64) throw new Error('.rox file is required');
        const sh = getSheet_();
        const vals = sh.getDataRange().getValues();
        let rowIdx = -1;
        for (let i = 1; i < vals.length; i++) { if (String(vals[i][0]) === String(body.id)) { rowIdx = i + 1; break; } }
        if (rowIdx < 0) throw new Error('Submission not found');
        const code = String(vals[rowIdx - 1][1] || 'SCHOOL');
        const folder = getFolder_();
        const splFile = saveFile_(folder, body.splBase64, code + '_main.spl');
        const roxFile = saveFile_(folder, body.roxBase64, code + '_' + (body.roxName || 'timetable.rox'));
        // v4.3: ZIP (main.spl + .rox sekali) — pilihan, dihantar oleh app v4.4.
        let zipUrl = '';
        if (body.zipBase64) {
          const zipFile = saveFile_(folder, body.zipBase64, body.zipName || (code + '_Extension.zip'));
          zipUrl = dlUrl_(zipFile);
          sh.getRange(rowIdx, 14).setValue(zipUrl);
        }
        sh.getRange(rowIdx, 7).setValue('ready');
        sh.getRange(rowIdx, 8).setValue(dlUrl_(splFile));
        sh.getRange(rowIdx, 9).setValue(dlUrl_(roxFile));
        sh.getRange(rowIdx, 10).setValue(body.roxName || 'timetable.rox');
        sh.getRange(rowIdx, 11).setValue(new Date());
        sh.getRange(rowIdx, 12).setValue(body.startDate || '');
        sh.getRange(rowIdx, 13).setValue(body.endDate || '');
        // v4.4 (v4.7 app): amaran templat kosong — main.spl tiada data jadual.
        sh.getRange(rowIdx, 15).setValue(body.templateWarning ? 'YA' : '');
        return out_({ ok: true, splUrl: dlUrl_(splFile), roxUrl: dlUrl_(roxFile), zipUrl: zipUrl });
      }

      if (action === 'deleteSubmission') {
        checkPin_(body.pin);
        const sh = getSheet_();
        const vals = sh.getDataRange().getValues();
        for (let i = 1; i < vals.length; i++) {
          if (String(vals[i][0]) === String(body.id)) { sh.deleteRow(i + 1); return out_({ ok: true }); }
        }
        throw new Error('Submission not found');
      }

      if (action === 'changePin') {
        checkPin_(body.oldPin);
        const np = String(body.newPin || '');
        if (np.length < 4) throw new Error('New PIN must be at least 4 characters');
        PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', np);
        return out_({ ok: true });
      }

      throw new Error('Unknown action: ' + action);
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}
