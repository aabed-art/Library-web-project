(function () {
  Auth.redirectIfLoggedIn();
  const form = document.getElementById('loginForm'); if (!form) return;
  Validation.attachNonWhitespace(form);
  const toggle = document.getElementById('togglePassword');
  toggle?.addEventListener('click', () => { const pass = document.getElementById('password'); pass.type = pass.type === 'password' ? 'text' : 'password'; toggle.textContent = pass.type === 'password' ? 'Show' : 'Hide'; });
  form.addEventListener('submit', async event => {
    event.preventDefault(); Validation.trimTextFields(form);
    const username = Validation.clean(form.elements.username.value).toLowerCase(); const password = form.elements.password.value;
    const user = Storage.find('users', item => String(item.username).toLowerCase() === username)[0];
    const hash = await hashPassword(password);
    if (!user || user.password !== hash) { alert('Invalid username or password'); return; }
    Auth.setSession(user); location.href = Auth.homeFor(user.role);
  });
  async function hashPassword(value) { const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)); return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join(''); }
})();
