(function () {
  const user = Auth.requireRole('user'); if (!user) return;
  const id = new URLSearchParams(location.search).get('id'); const book = id ? Storage.getById('books', id) : null;
  const main = document.querySelector('.main-content');
  function showNotFound() {
    if (!document.getElementById('book-not-found')) {
      const msg = document.createElement('section');
      msg.id = 'book-not-found';
      msg.className = 'empty-state';
      const h = document.createElement('h2');
      h.textContent = 'Book not found';
      const p = document.createElement('p');
      p.textContent = 'This book does not exist in the library catalogue.';
      const a = document.createElement('a');
      a.href = 'catalogue.html';
      a.textContent = 'Back to catalogue';
      msg.append(h, p, a);
      const welcome = document.querySelector('.welcome-row');
      if (welcome) welcome.after(msg); else main?.prepend(msg);
    }
    const layout = document.querySelector('.book-details-layout');
    if (layout) layout.hidden = true;
    const action = document.querySelector('.action-bar-box');
    if (action) action.hidden = true;
    const alertBox = document.getElementById('detail-alert');
    if (alertBox) alertBox.hidden = true;
  }
  if (!book) { showNotFound(); return; }
  const put = (selector, value) => { const el = document.querySelector(selector); if (el) el.textContent = value; };
  put('#breadcrumb-title', book.title); put('#book-title-heading', book.title); put('#cover-kicker-text', book.kicker || 'THE READING ROOM'); put('#cover-title-text', book.title.toUpperCase()); put('#cover-author-text', `BY ${book.author.toUpperCase()}`); put('#detail-category', book.category.toUpperCase()); put('#detail-title', book.title); put('#detail-author', `By ${book.author}`); put('#detail-book-id', String(book.id)); put('#detail-meta-category', book.category); put('#detail-description', book.description);
  const visual = document.getElementById('detail-cover-visual'); if (visual) visual.className = `detail-cover-card ${book.coverTheme || 'cover-orange'}`;
  const borrow = document.getElementById('borrow-btn'), ret = document.getElementById('return-btn'); const alertBox = document.getElementById('detail-alert');
  function update() {
    const current = Storage.getById('books', book.id);
    if (!current) { showNotFound(); return; }
    const mine = current.status === 'Borrowed' && String(current.borrowedBy) === String(user.id);
    put('#detail-status', current.status);
    const borrower = current.borrowedBy ? Storage.getById('users', current.borrowedBy) : null;
    put('#detail-meta-availability', current.status === 'Available' ? 'Ready to Borrow' : mine ? 'Checked out to your account' : `Borrowed by ${borrower ? borrower.username : 'another reader'}`);
    put('#detail-meta-loan', current.status === 'Available' ? 'Not borrowed' : `${borrower ? borrower.username : 'Unknown'} · ${current.borrowDate || 'Date unavailable'}`);
    const status = document.getElementById('detail-status');
    if (status) status.className = `status ${current.status === 'Available' ? 'status-available' : 'status-borrowed'}`;
    borrow.hidden = current.status !== 'Available';
    borrow.style.display = current.status !== 'Available' ? 'none' : 'inline-flex';
    ret.hidden = !mine;
    ret.style.display = mine ? 'inline-flex' : 'none';
    put('#action-hint', current.status === 'Available' ? 'This book is currently available to borrow.' : mine ? 'You currently have this book. Return it when finished.' : 'This book is currently borrowed by another reader.');
  }
  function sessionStillMatches() {
    const current = Auth.getSession();
    return current && current.role === 'user' && String(current.id) === String(user.id);
  }
  function localDate() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  borrow?.addEventListener('click', () => {
    if (!sessionStillMatches()) { alert('Your session has changed. Please reload the page.'); return; }
    const current = Storage.getById('books', book.id);
    if (!current || current.status !== 'Available') { alert('This book is no longer available.'); update(); return; }
    Storage.update('books', current.id, { status: 'Borrowed', borrowedBy: user.id, borrowDate: localDate() });
    put('#detail-alert-title', 'Book Borrowed!');
    put('#detail-alert-msg', `"${current.title}" has been added to your borrowed books.`);
    alertBox.hidden = false;
    update();
  });
  ret?.addEventListener('click', () => {
    if (!sessionStillMatches()) { alert('Your session has changed. Please reload the page.'); return; }
    const current = Storage.getById('books', book.id);
    if (!current || current.status !== 'Borrowed' || String(current.borrowedBy) !== String(user.id)) { alert('Only the borrower can return this book.'); update(); return; }
    Storage.update('books', current.id, { status: 'Available', borrowedBy: null, borrowDate: null });
    put('#detail-alert-title', 'Book Returned!');
    put('#detail-alert-msg', `"${current.title}" is now available in the catalogue.`);
    alertBox.hidden = false;
    update();
  });
  update();
})();
