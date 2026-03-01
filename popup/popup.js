(function () {
  const stateEl = document.getElementById('state');
  const listWrap = document.getElementById('list-wrap');
  const tableSelect = document.getElementById('table-select');
  const bomEl = document.getElementById('bom');
  const detectBtn = document.getElementById('detect');
  const exportBtn = document.getElementById('export');

  const DELIMITER = ';';

  let currentTabId = null;
  let tables = [];

  function setState(text, isError = false) {
    stateEl.textContent = text;
    stateEl.className = 'state' + (isError ? ' error' : '');
  }

  function setLoading(loading) {
    detectBtn.disabled = loading;
    if (loading) setState('Detecting…');
  }

  function safeFilename(title) {
    const base = (title || 'export').replace(/[^\w\s\-\.]/g, '').trim().slice(0, 80) || 'export';
    return base.endsWith('.csv') ? base : base + '.csv';
  }

  function loadPrefs() {
    chrome.runtime.sendMessage({ type: 'getPrefs' }, (prefs) => {
      if (chrome.runtime.lastError) return;
      if (prefs && prefs.bom !== undefined) bomEl.checked = prefs.bom;
    });
  }

  function savePrefs() {
    chrome.runtime.sendMessage({
      type: 'setPrefs',
      delimiter: DELIMITER,
      bom: bomEl.checked
    });
  }

  function injectAndGetTables() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.id) {
        setState('Open a web page then try again.', true);
        setLoading(false);
        return;
      }
      if (tab.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') || tab.url.startsWith('edge://'))) {
        setState('Open a web page then try again.', true);
        setLoading(false);
        return;
      }
      currentTabId = tab.id;
      const files = ['shared/csv-escape.js', 'content/table-to-csv.js', 'content/content.js'];
      chrome.scripting.executeScript({ target: { tabId: tab.id }, files }, () => {
        if (chrome.runtime.lastError) {
          setState('Open a web page then try again.', true);
          setLoading(false);
          return;
        }
        chrome.tabs.sendMessage(tab.id, { type: 'getTables' }, (response) => {
          setLoading(false);
          if (chrome.runtime.lastError) {
            setState('Error: page may be protected. Try again.', true);
            return;
          }
          if (response && response.error) {
            setState(response.error, true);
            return;
          }
          tables = (response && response.tables) || [];
          if (tables.length === 0) {
            setState('No table detected on this page.');
            listWrap.classList.add('hidden');
            exportBtn.disabled = true;
            return;
          }
          setState(tables.length + ' table(s) detected.');
          listWrap.classList.remove('hidden');
          tableSelect.innerHTML = '';
          tables.forEach((t, i) => {
            const opt = document.createElement('option');
            opt.value = i;
            opt.textContent = `Table ${i + 1} — ${t.rowCount} × ${t.colCount}${t.headerPreview ? ' : ' + t.headerPreview.slice(0, 40) + (t.headerPreview.length > 40 ? '…' : '') : ''}`;
            tableSelect.appendChild(opt);
          });
          exportBtn.disabled = false;
        });
      });
    });
  }

  detectBtn.addEventListener('click', () => {
    setLoading(true);
    injectAndGetTables();
  });

  exportBtn.addEventListener('click', () => {
    if (!currentTabId || tables.length === 0) return;
    const index = parseInt(tableSelect.value, 10);
    if (isNaN(index) || index < 0 || index >= tables.length) return;
    savePrefs();
    exportBtn.disabled = true;
    setState('Exporting…');
    chrome.tabs.sendMessage(currentTabId, {
      type: 'exportTable',
      index,
      delimiter: DELIMITER,
      bom: bomEl.checked
    }, (response) => {
      exportBtn.disabled = false;
      if (chrome.runtime.lastError) {
        setState('Unable to export this table.', true);
        return;
      }
      if (response && response.error) {
        setState('Unable to export this table.', true);
        return;
      }
      if (response && response.downloaded) {
        setState('CSV downloaded.');
        return;
      }
      if (response && response.csv) {
        chrome.tabs.get(currentTabId, (tab) => {
          const filename = safeFilename(tab?.title);
          const blob = new Blob([response.csv], { type: 'text/csv;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          chrome.downloads.download({ url, filename, saveAs: true }, () => {
            URL.revokeObjectURL(url);
            setState('CSV downloaded.');
          });
        });
        return;
      }
      setState('Unexpected response.', true);
    });
  });

  bomEl.addEventListener('change', savePrefs);

  loadPrefs();
  setLoading(true);
  injectAndGetTables();
})();
