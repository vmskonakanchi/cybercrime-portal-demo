let cachedBootstrap = null;

export function getBootstrap() {
  if (cachedBootstrap) return cachedBootstrap;
  const el = document.getElementById('appBootstrap');
  if (!el) {
    cachedBootstrap = { lang: 'en-IN', strings: {}, config: {} };
    return cachedBootstrap;
  }
  try {
    cachedBootstrap = JSON.parse(el.textContent || '{}');
  } catch {
    cachedBootstrap = { lang: 'en-IN', strings: {}, config: {} };
  }
  return cachedBootstrap;
}

export function setLanguageCookie(lang) {
  document.cookie = `lang=${encodeURIComponent(lang)}; path=/; max-age=2592000; SameSite=Lax`;
}

export function getSessionId() {
  const fromUrl = new URLSearchParams(window.location.search).get('session');
  if (fromUrl) return fromUrl;
  return localStorage.getItem('currentSessionId') || '';
}

export function setSessionId(sessionId) {
  localStorage.setItem('currentSessionId', sessionId);
}

export function clearSession() {
  localStorage.removeItem('currentSessionId');
}

export function goTo(path, sessionId, lang) {
  const params = new URLSearchParams();
  if (sessionId) params.set('session', sessionId);
  const resolvedLang = lang || getBootstrap().lang;
  if (resolvedLang) params.set('lang', resolvedLang);
  const qs = params.toString();
  window.location.href = qs ? `${path}?${qs}` : path;
}

export function showError(element, message) {
  if (!element) return;
  element.textContent = message;
  element.classList.remove('hidden');
}

export function hideError(element) {
  if (element) element.classList.add('hidden');
}

export function startOver() {
  clearSession();
  window.location.href = '/';
}
