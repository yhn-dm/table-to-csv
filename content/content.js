const CSV_SIZE_THRESHOLD_BYTES = 800 * 1024;

function getTables() {
  const tables = document.querySelectorAll('table');
  const result = [];
  for (let i = 0; i < tables.length; i++) {
    const table = tables[i];
    const grid = window.TABLE_TO_CSV_BUILD && window.TABLE_TO_CSV_BUILD.walkTable(table);
    const rowCount = grid ? grid.length : table.rows.length;
    const colCount = grid && grid[0] ? grid[0].length : (table.rows[0] ? table.rows[0].cells.length : 0);
    let headerPreview = '';
    if (table.rows[0]) {
      const cells = [];
      for (const cell of table.rows[0].cells) {
        cells.push((cell.textContent || '').trim());
      }
      headerPreview = cells.join(' ').replace(/\s+/g, ' ').slice(0, 80);
    }
    result.push({ rowCount, colCount, headerPreview });
  }
  return { tables: result };
}

function safeFilename() {
  const base = (document.title || location.hostname || 'export').replace(/[^\w\s\-\.]/g, '').trim().slice(0, 80) || 'export';
  return base.endsWith('.csv') ? base : base + '.csv';
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const type = message && message.type;

  if (type === 'getTables') {
    try {
      if (!window.TABLE_TO_CSV_BUILD || !window.TABLE_TO_CSV_BUILD.walkTable) {
        sendResponse({ error: 'Table-to-csv script not loaded.' });
        return;
      }
      sendResponse(getTables());
    } catch (e) {
      sendResponse({ error: (e && e.message) || 'getTables error' });
    }
    return false;
  }

  if (type === 'exportTable') {
    try {
      const { index, delimiter, bom } = message;
      if (!window.TABLE_TO_CSV_BUILD || !window.TABLE_TO_CSV_BUILD.walkTable || !window.TABLE_TO_CSV_BUILD.buildCSVString) {
        sendResponse({ error: 'Table-to-csv script not loaded.' });
        return false;
      }
      const tables = document.querySelectorAll('table');
      if (index == null || index < 0 || index >= tables.length) {
        sendResponse({ error: 'Invalid table index.' });
        return false;
      }
      const table = tables[index];
      const grid = window.TABLE_TO_CSV_BUILD.walkTable(table);
      const delim = typeof delimiter === 'string' ? delimiter : ';';
      const useBom = bom !== false;
      const csv = window.TABLE_TO_CSV_BUILD.buildCSVString(grid, delim, useBom);
      const byteLength = new TextEncoder().encode(csv).length;

      if (byteLength <= CSV_SIZE_THRESHOLD_BYTES) {
        sendResponse({ csv });
        return false;
      }

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      chrome.downloads.download({
        url,
        filename: safeFilename(),
        saveAs: true
      }, () => {
        URL.revokeObjectURL(url);
        sendResponse({ downloaded: true });
      });
      return true;
    } catch (e) {
      sendResponse({ error: (e && e.message) || 'Export error' });
      return false;
    }
  }

  sendResponse({ error: 'Unknown message type.' });
  return false;
});
