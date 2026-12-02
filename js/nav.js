(function renderNavigation() {
  const user = Auth.getSession();
  const isAdmin = user && user.role === 'admin';
  const isUser = user && user.role === 'user';
  const current = location.pathname.split('/').pop() || 'home.html';
  const items = [{ label: 'Home', href: 'home.html' }];
  if (user) {
    if (isUser) items.push({ label: 'Catalogue', href: 'catalogue.html' }, { label: 'My Borrowed Books', href: 'my-books.html' });
    if (isAdmin) items.push({ label: 'Admin Dashboard', href: 'admin-dashboard.html' }, { label: 'Add Book', href: 'add-edit-book.html' });
    items.push({ label: 'Project Cover', href: 'studentsdata.html' });
  } else items.push({ label: 'Login', href: 'loginPage.html' }, { label: 'Sign up', href: 'signup.html' });
  function makeLink(item, sidebar = false) {
    const a = document.createElement('a'); a.href = item.href; a.textContent = item.label;
    if (item.href === current) a.classList.add('active');
    if (sidebar) { const icon = document.createElement('span'); icon.className = 'nav-icon'; icon.textContent = item.href === 'home.html' ? '⌂' : item.href === 'catalogue.html' ? '▤' : item.href === 'my-books.html' ? '▣' : item.href === 'admin-dashboard.html' ? '⚙' : '＋'; a.prepend(icon); }
    return a;
  }
  document.querySelectorAll('.side-nav').forEach(nav => nav.remove());
  document.querySelectorAll('.side-label, .role-switch-badge').forEach(el => el.remove());
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) {
    const nav = document.createElement('nav'); nav.className = 'side-nav'; nav.setAttribute('aria-label', 'Main navigation');
    items.forEach(item => nav.append(makeLink(item, true)));
    if (user) { const name = document.createElement('p'); name.className = 'signed-in-user'; name.textContent = `Signed in: ${user.username} (${user.role})`; nav.append(name); const logout = document.createElement('a'); logout.href = 'loginPage.html'; logout.textContent = 'Log Out'; logout.dataset.logout = 'true'; nav.append(logout); }
    const brand = sidebar.querySelector('.brand'); if (brand) brand.after(nav);
  }
  const publicNav = document.querySelector('.public-nav');
  if (publicNav) { publicNav.replaceChildren(...items.map(item => makeLink(item))); }
  const actions = document.querySelector('.public-nav-actions');
  if (actions) {
    actions.replaceChildren();
    if (user) { const label = document.createElement('span'); label.textContent = `${user.username} · ${user.role}`; actions.append(label); const logout = document.createElement('a'); logout.href = 'loginPage.html'; logout.className = 'btn btn-secondary btn-sm'; logout.textContent = 'Log Out'; logout.dataset.logout = 'true'; actions.append(logout); }
    else { const login = document.createElement('a'); login.href = 'loginPage.html'; login.className = 'btn btn-secondary btn-sm'; login.textContent = 'Log In'; const signup = document.createElement('a'); signup.href = 'signup.html'; signup.className = 'btn btn-primary btn-sm'; signup.textContent = 'Sign Up'; actions.append(login, signup); }
  }
  document.querySelectorAll('a[href="admin-dashboard.html"], a[href="add-edit-book.html"], a[href="my-books.html"], a[href="catalogue.html"]').forEach(a => {
    if (!user) a.hidden = true;
    else if (isAdmin && (a.getAttribute('href') === 'catalogue.html' || a.getAttribute('href') === 'my-books.html')) a.hidden = true;
    else if (isUser && (a.getAttribute('href') === 'admin-dashboard.html' || a.getAttribute('href') === 'add-edit-book.html')) a.hidden = true;
  });
  const userChip = document.querySelector('.user-chip');
  if (userChip && user) { const strong = userChip.querySelector('strong'); const small = userChip.querySelector('small'); const avatar = userChip.querySelector('.avatar'); if (strong) strong.textContent = user.username; if (small) small.textContent = user.role === 'admin' ? 'Administrator' : 'Library User'; if (avatar) avatar.textContent = user.username.slice(0, 2).toUpperCase(); }
  document.addEventListener('click', event => { const logout = event.target.closest('[data-logout]'); if (logout) { event.preventDefault(); Auth.clearSession(); location.href = 'loginPage.html'; } });
})();
