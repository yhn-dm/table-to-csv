const PREFS_KEY = 'prefs';

const MESSAGE_TYPES = {
  GET_TABLES: 'getTables',
  EXPORT_TABLE: 'exportTable',
  GET_PREFS: 'getPrefs',
  SET_PREFS: 'setPrefs'
};

const CSV_SIZE_THRESHOLD_BYTES = 800 * 1024;

if (typeof window !== 'undefined') {
  window.TABLE_TO_CSV_CONSTANTS = { PREFS_KEY, MESSAGE_TYPES, CSV_SIZE_THRESHOLD_BYTES };
}
