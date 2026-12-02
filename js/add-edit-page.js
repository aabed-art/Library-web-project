(function () {
  const user = Auth.requireRole('admin'); if (!user) return;
  const form = document.getElementById('bookForm'); if (!form) return;
  Validation.attachNonWhitespace(form);
  const params = new URLSearchParams(location.search); const id = params.get('id'); const existing = id ? Storage.getById('books', id) : null;
  if (id && !existing) { alert('Book not found.'); location.replace('admin-dashboard.html'); return; }
  if (existing && existing.status === 'Borrowed') { /* Text fields may be edited; status/borrower remain unchanged. */ }
  const idInput = document.getElementById('book-id'); idInput.value = existing ? existing.id : 'Generated when saved';
  const badge = document.getElementById('mode-badge'), title = document.getElementById('page-title'), crumb = document.getElementById('form-breadcrumb');
  if (existing) { if (badge) badge.textContent = `Mode: Editing Book (${existing.id})`; if (title) title.textContent = 'Edit Book Record'; if (crumb) crumb.textContent = `Edit Book ${existing.id}`; }
  if (existing) { document.getElementById('book-title').value = existing.title; document.getElementById('book-author').value = existing.author; document.getElementById('book-category').value = existing.category; document.getElementById('cover-theme').value = existing.coverTheme || 'cover-orange'; document.getElementById('cover-kicker').value = existing.kicker || ''; document.getElementById('book-desc').value = existing.description; }
  form.addEventListener('submit', event => { event.preventDefault(); if (Auth.getSession()?.role !== 'admin') { alert('Access denied.'); return; } Validation.trimTextFields(form); if (!form.reportValidity()) return; const titleVal = Validation.clean(document.getElementById('book-title').value), author = Validation.clean(document.getElementById('book-author').value), category = document.getElementById('book-category').value, description = Validation.clean(document.getElementById('book-desc').value);
    const record = { title: titleVal, author, category, description, coverTheme: document.getElementById('cover-theme').value, kicker: Validation.clean(document.getElementById('cover-kicker').value) || 'THE READING ROOM' };
    if (existing) Storage.update('books', existing.id, record); else Storage.insert('books', { ...record, status: 'Available', borrowedBy: null, borrowDate: null });
    const alertBox = document.getElementById('form-alert'); if (alertBox) { document.getElementById('alert-title').textContent = 'Success!'; document.getElementById('alert-msg').textContent = `Book "${titleVal}" has been saved to the catalogue.`; alertBox.hidden = false; }
    setTimeout(() => location.href = 'admin-dashboard.html', 700);
  });
  form.addEventListener('reset', () => { setTimeout(() => { if (!existing) idInput.value = 'Generated when saved'; }, 0); });
})();
