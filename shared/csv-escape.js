function escapeCell(value, delimiter) {
  if (value == null) return '';
  const s = String(value).trim();
  const mustQuote = /["\r\n]/.test(s) || s.includes(delimiter);
  if (!mustQuote) return s;
  return '"' + s.replace(/"/g, '""') + '"';
}

function addBOM() {
  return '\uFEFF';
}

if (typeof globalThis !== 'undefined') {
  globalThis.TABLE_TO_CSV_ESCAPE = { escapeCell, addBOM };
}
if (typeof window !== 'undefined') {
  window.TABLE_TO_CSV_ESCAPE = { escapeCell, addBOM };
}
