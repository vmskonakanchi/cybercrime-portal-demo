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

export function goTo(page, sessionId) {
  const url = sessionId ? `${page}?session=${encodeURIComponent(sessionId)}` : page;
  window.location.href = url;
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
  window.location.href = 'index.html';
}
