function getEscape() {
  const e = (typeof globalThis !== 'undefined' && globalThis.TABLE_TO_CSV_ESCAPE) ||
            (typeof window !== 'undefined' && window.TABLE_TO_CSV_ESCAPE);
  if (e) return e;
  return {
    escapeCell: (value, delimiter) => {
      if (value == null) return '';
      const s = String(value).trim();
      const mustQuote = /["\r\n]/.test(s) || s.includes(delimiter);
      return mustQuote ? '"' + s.replace(/"/g, '""') + '"' : s;
    },
    addBOM: () => '\uFEFF'
  };
}

function walkTable(tableEl) {
  const rows = tableEl.rows;
  if (!rows.length) return [];

  const numRows = rows.length;
  let numCols = 0;
  for (let i = 0; i < numRows; i++) {
    let cols = 0;
    for (const cell of rows[i].cells) {
      cols += cell.colSpan || 1;
    }
    numCols = Math.max(numCols, cols);
  }
  if (numCols === 0) return [];

  const grid = Array.from({ length: numRows }, () => Array(numCols).fill(null));

  for (let r = 0; r < numRows; r++) {
    const tr = rows[r];
    let c = 0;
    for (const cell of tr.cells) {
      while (c < numCols && grid[r][c] !== null) c++;
      if (c >= numCols) break;
      const rowSpan = cell.rowSpan || 1;
      const colSpan = cell.colSpan || 1;
      const text = (cell.textContent || '').trim().replace(/\s+/g, ' ');
      for (let ri = 0; ri < rowSpan; ri++) {
        for (let ci = 0; ci < colSpan; ci++) {
          if (r + ri < numRows && c + ci < numCols) {
            grid[r + ri][c + ci] = text;
          }
        }
      }
      c += colSpan;
    }
  }

  return grid;
}

function buildCSVString(grid, delimiter, addBOM) {
  const esc = getEscape();
  const lines = grid.map(row =>
    row.map(cell => esc.escapeCell(cell, delimiter)).join(delimiter)
  );
  const csv = lines.join('\r\n');
  return addBOM ? esc.addBOM() + csv : csv;
}

if (typeof globalThis !== 'undefined') {
  globalThis.TABLE_TO_CSV_BUILD = { walkTable, buildCSVString };
}
if (typeof window !== 'undefined') {
  window.TABLE_TO_CSV_BUILD = { walkTable, buildCSVString };
}
