(function () {
  const user = Auth.requireRole('user'); if (!user) return;
  const grid = document.getElementById('catalogue-grid'); if (!grid) return;
  const title = document.getElementById('title-input'), author = document.getElementById('author-input'), category = document.getElementById('category-select'), status = document.getElementById('status-select');
  const count = document.getElementById('results-count'), empty = document.getElementById('no-results-state');
  function render() {
    const all = Storage.getAll('books'); const t = title.value.trim().toLowerCase(), a = author.value.trim().toLowerCase(), c = category.value, s = status.value;
    const rows = all.filter(b => (!t || b.title.toLowerCase().includes(t)) && (!a || b.author.toLowerCase().includes(a)) && (!c || b.category === c) && (!s || b.status === s));
    grid.replaceChildren(); rows.forEach(book => grid.append(makeBookCard(book, { borrowAction: true })));
    count.textContent = String(rows.length); empty.hidden = rows.length > 0;
    if (!all.length) { empty.hidden = false; empty.querySelector('h2').textContent = 'No books in the catalogue yet'; empty.querySelector('p').textContent = 'The library is empty. An administrator can add the first book.'; }
    else { empty.querySelector('h2').textContent = 'No books found'; empty.querySelector('p').textContent = 'No titles matched your current filters. Try searching with different keywords or clearing filters.'; }
  }
  function resetFilters() { title.value = ''; author.value = ''; category.value = ''; status.value = ''; render(); }
  [title, author].forEach(el => el.addEventListener('input', render)); [category, status].forEach(el => el.addEventListener('change', render));
  document.getElementById('reset-filters-btn')?.addEventListener('click', resetFilters);
  document.querySelector('#no-results-state button')?.addEventListener('click', resetFilters);
  document.getElementById('search-filter-form')?.addEventListener('submit', event => { event.preventDefault(); render(); });
  render();
})();
