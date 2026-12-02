const Auth = (() => {
  const SESSION_KEY = 'readingRoom_session';
  function setSession(user) { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, username: user.username, role: user.role })); }
  function getSession() { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; } }
  function clearSession() { sessionStorage.removeItem(SESSION_KEY); }
  function homeFor(role) { return role === 'admin' ? 'admin-dashboard.html' : 'catalogue.html'; }
  function requireLogin() { const user = getSession(); if (!user) { location.replace('loginPage.html'); return false; } return user; }
  function requireRole(role) { const user = requireLogin(); if (!user) return false; if (user.role !== role) { alert('Access denied. You do not have permission to view this page.'); location.replace(homeFor(user.role)); return false; } document.body.style.visibility = 'visible'; return user; }
  function redirectIfLoggedIn() { const user = getSession(); if (user) location.replace(homeFor(user.role)); }
  return { setSession, getSession, clearSession, requireLogin, requireRole, homeFor, redirectIfLoggedIn };
})();
