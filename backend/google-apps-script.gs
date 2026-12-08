/**
 * RSVP backend · Kanika Kapoor Live in Concert
 * ------------------------------------------------------------------
 * Stores every RSVP as a new row in a Google Sheet. Free, no server.
 *
 * SETUP (about 5 minutes):
 * 1. Create a new Google Sheet, e.g. "Kanika Kapoor Concert RSVPs".
 * 2. In the sheet: Extensions → Apps Script. Delete any code there
 *    and paste this whole file. Click Save.
 * 3. Deploy → New deployment → gear icon → "Web app".
 *      Description:     RSVP
 *      Execute as:      Me
 *      Who has access:  Anyone
 *    Click Deploy and authorise when Google asks.
 * 4. Copy the "Web app URL" (ends in /exec) and paste it into
 *    config.js → rsvp.endpoint. Upload config.js again.
 * 5. Open your invitation, send a test RSVP, and check that a row
 *    appears in the "RSVPs" tab.
 *
 * If you change this code later: Deploy → Manage deployments →
 * edit (pencil) → Version: "New version" → Deploy. The URL stays the same.
 */

var SHEET_NAME = "RSVPs";
var HEADERS = ["Received at (IST)", "Name", "Response", "Name in invite link", "Invite link", "Device", "Submitted at (guest clock)"];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var data = {};
    try { data = JSON.parse(e.postData.contents); } catch (err) { data = e.parameter || {}; }

    var sheet = getSheet_();
    sheet.appendRow([
      Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MM-yyyy HH:mm:ss"),
      clean_(data.name),
      clean_(data.response),
      clean_(data.invitedAs),
      clean_(data.link),
      clean_(data.userAgent),
      clean_(data.submittedAt)
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the URL in a browser shows this – handy to check it's live
function doGet() {
  return json_({ ok: true, service: "Kanika Kapoor concert RSVP", status: "running" });
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#4a0d1c").setFontColor("#f4e2b0");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Stops spreadsheet formula injection (values starting with = + - @)
function clean_(v) {
  var s = String(v == null ? "" : v).slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
