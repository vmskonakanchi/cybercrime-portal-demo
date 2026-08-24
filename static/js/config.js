const DEFAULT_CONFIG = {
  apiBase: '',
};

function readStoredConfig() {
  try {
    const stored = localStorage.getItem('appConfig');
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

window.APP_CONFIG = Object.assign({}, DEFAULT_CONFIG, readStoredConfig());

export const API_BASE = window.APP_CONFIG.apiBase || '';

export function setApiBase(value) {
  const next = Object.assign({}, window.APP_CONFIG, { apiBase: value });
  window.APP_CONFIG = next;
  localStorage.setItem('appConfig', JSON.stringify(next));
}
