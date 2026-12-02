(function () {
  const user = Auth.requireRole('admin'); if (!user) return;
  const tbody = document.getElementById('bookRows'); if (!tbody) return;
  const search = document.getElementById('search'), category = document.getElementById('category'), availability = document.getElementById('availability');
  function render() {
    const q = search.value.trim().toLowerCase(), c = category.value, s = availability.value;
    const books = Storage.getAll('books'); const filtered = books.filter(b => (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)) && (!c || b.category === c) && (!s || b.status === s));
    tbody.replaceChildren(); filtered.forEach(book => {
      const tr = document.createElement('tr'); tr.dataset.id = book.id;
      const tdBook = document.createElement('td'); const cell = document.createElement('div'); cell.className = 'book-cell'; const cover = document.createElement('div'); cover.className = 'cover orange'; cover.textContent = 'READ'; const text = document.createElement('div'); const title = document.createElement('div'); title.className = 'book-title'; title.textContent = book.title; const author = document.createElement('div'); author.className = 'book-author'; author.textContent = book.author; text.append(title, author); cell.append(cover, text); tdBook.append(cell);
      const tdId = document.createElement('td'); tdId.textContent = String(book.id); const tdCat = document.createElement('td'); const cat = document.createElement('span'); cat.className = 'category'; cat.textContent = book.category; tdCat.append(cat); const tdStatus = document.createElement('td'); const pill = document.createElement('span'); pill.className = `status ${book.status === 'Available' ? 'status-available' : 'status-borrowed'}`; pill.textContent = book.status; tdStatus.append(pill);
      const tdBorrower = document.createElement('td'); const borrower = book.borrowedBy ? Storage.getById('users', book.borrowedBy) : null; tdBorrower.textContent = borrower ? borrower.username : '—';
      const tdActions = document.createElement('td'); tdActions.style.textAlign = 'right'; const actions = document.createElement('div'); actions.className = 'actions'; actions.style.justifyContent = 'flex-end'; const edit = document.createElement('a'); edit.className = 'btn btn-secondary btn-sm'; edit.href = `add-edit-book.html?id=${book.id}`; edit.textContent = 'Edit'; const del = document.createElement('button'); del.className = 'btn btn-danger btn-sm'; del.type = 'button'; del.dataset.delete = String(book.id); del.textContent = 'Delete'; actions.append(edit, del); tdActions.append(actions); tr.append(tdBook, tdId, tdCat, tdStatus, tdBorrower, tdActions); tbody.append(tr);
    });
    const total = books.length, available = books.filter(b => b.status === 'Available').length, borrowed = total - available;
    document.getElementById('totalCount').textContent = `${total} titles`; document.getElementById('availableCount').textContent = `${available} copies`; document.getElementById('borrowedCount').textContent = `${borrowed} copies`;
    const noResults = document.getElementById('noResults'); if (noResults) { noResults.hidden = filtered.length > 0; if (!books.length) noResults.textContent = 'No books have been added yet.'; }
  }
  [search].forEach(el => el?.addEventListener('input', render)); [category, availability].forEach(el => el?.addEventListener('change', render));
  document.querySelectorAll('[data-clear-filters], button[onclick*="clearFilters"]').forEach(btn => btn.addEventListener('click', () => { search.value = ''; category.value = ''; availability.value = ''; render(); }));
  document.getElementById('admin-reset-filters')?.addEventListener('click', () => { search.value = ''; category.value = ''; availability.value = ''; render(); });
  tbody.addEventListener('click', event => { if (Auth.getSession()?.role !== 'admin') { alert('Access denied.'); return; } const btn = event.target.closest('[data-delete]'); if (!btn) return; const book = Storage.getById('books', btn.dataset.delete); if (!book) return; if (book.status === 'Borrowed') { alert('This book cannot be deleted while it is borrowed.'); return; } if (confirm(`Delete the book "${book.title}" permanently? This action cannot be undone.`)) { Storage.remove('books', book.id); render(); } });
  render();
})();
