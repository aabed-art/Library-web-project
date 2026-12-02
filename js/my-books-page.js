(function () {
  const user = Auth.requireRole('user'); if (!user) return;
  const grid = document.getElementById('book-grid'); if (!grid) return;
  const empty = document.getElementById('empty-state'); const count = document.getElementById('borrowed-count');
  function render() {
    const books = Storage.find('books', b => b.status === 'Borrowed' && String(b.borrowedBy) === String(user.id));
    grid.replaceChildren(); books.forEach(book => grid.append(makeBookCard(book, { returnAction: true })));
    count.textContent = String(books.length); empty.hidden = books.length > 0;
    const allBooks = Storage.getAll('books'); const availableCount = document.getElementById('available-books-count'); const totalCount = document.getElementById('catalogue-books-count');
    if (availableCount) availableCount.textContent = `${allBooks.filter(b => b.status === 'Available').length} books`;
    if (totalCount) totalCount.textContent = `${allBooks.length} books`;
    if (!books.length) { const h = empty.querySelector('h2'); const p = empty.querySelector('p'); if (h) h.textContent = 'Your shelf is empty'; if (p) p.textContent = 'You have no borrowed books yet. Browse the catalogue to borrow a book.'; }
  }
  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-return]');
    if (!button) return;
    const session = Auth.getSession();
    if (!session || session.role !== 'user' || String(session.id) !== String(user.id)) {
      alert('Your session has changed. Please reload the page.');
      return;
    }
    const book = Storage.getById('books', button.dataset.return);
    if (!book || book.status !== 'Borrowed' || String(book.borrowedBy) !== String(user.id)) {
      alert('Only the borrower can return this book.');
      render();
      return;
    }
    Storage.update('books', book.id, { status: 'Available', borrowedBy: null, borrowDate: null });
    document.getElementById('returned-notice').hidden = false;
    render();
  });
  render();
})();
