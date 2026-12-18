/** @OnlyCurrentDoc */

const STOCK_PROPERTY = 'seiseiStock';
const STOCK_RANGE = 'SeiseiStockLimits';
const STOCK_ROWS = [
  ['total', 'Сейтан Сэйсей (всего)'],
  ['singles', 'Сейтан Сэйсей (одинарные)'],
  ['asparagus', 'Спаржа Сэйсей'],
];

function onEdit(event) {
  if (event.range.getSheet().getSheetId() === 0) refreshSeiseiStock();
}

function initializeSeiseiStock() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet.getRangeByName(STOCK_RANGE)) {
    const sheet = spreadsheet.getSheets().find((item) => item.getSheetId() === 0);
    spreadsheet.setNamedRange(STOCK_RANGE, sheet.getRange('B58:E60'));
  }
  refreshSeiseiStock();
}

function refreshSeiseiStock() {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  const properties = PropertiesService.getScriptProperties();
  try {
    const range = SpreadsheetApp.getActiveSpreadsheet().getRangeByName(STOCK_RANGE);
    if (!range) throw new Error('Run initializeSeiseiStock first.');
    SpreadsheetApp.flush();
    const rows = range.getValues();
    const stock = { updatedAt: Date.now() };

    STOCK_ROWS.forEach(([key, expectedLabel], index) => {
      const [label, ordered, limit, remaining] = rows[index];
      if (label !== expectedLabel || ![ordered, limit, remaining].every(Number.isSafeInteger)
          || ordered < 0 || limit <= 0 || remaining !== limit - ordered) {
        throw new Error('Check the Seisei limits in B58:E60.');
      }
      stock[key] = { remaining: Math.max(0, remaining), limit };
    });

    properties.setProperty(STOCK_PROPERTY, JSON.stringify(stock));
  } catch (error) {
    properties.deleteProperty(STOCK_PROPERTY);
    throw error;
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  const value = PropertiesService.getScriptProperties().getProperty(STOCK_PROPERTY);
  const snapshot = value && JSON.parse(value);
  const data = snapshot && Date.now() - snapshot.updatedAt <= 5 * 60 * 1000
    ? { total: snapshot.total, singles: snapshot.singles, asparagus: snapshot.asparagus }
    : { error: 'stock_unavailable' };
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
