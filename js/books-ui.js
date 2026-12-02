function makeBookCard(book, options = {}) {
  const card = document.createElement('article'); card.className = 'book-card'; card.dataset.id = book.id; card.dataset.title = book.title; card.dataset.author = book.author; card.dataset.category = book.category; card.dataset.status = book.status;
  const visual = document.createElement('div'); visual.className = `book-visual ${book.coverTheme || 'cover-orange'}`;
  const kicker = document.createElement('span'); kicker.className = 'cover-kicker'; kicker.textContent = book.kicker || 'THE READING ROOM';
  const coverTitle = document.createElement('div'); coverTitle.className = 'cover-title'; coverTitle.textContent = book.title.toUpperCase();
  const coverAuthor = document.createElement('div'); coverAuthor.className = 'cover-author'; coverAuthor.textContent = book.author.toUpperCase(); visual.append(kicker, coverTitle, coverAuthor);
  const info = document.createElement('div'); info.className = 'book-info';
  const topline = document.createElement('div'); topline.className = 'book-topline';
  const category = document.createElement('span'); category.className = 'category'; category.textContent = book.category.toUpperCase();
  const status = document.createElement('span'); status.className = `status ${book.status === 'Available' ? 'status-available' : 'status-borrowed'}`; status.textContent = book.status; topline.append(category, status);
  const title = document.createElement('h3'); title.textContent = book.title;
  const author = document.createElement('p'); author.className = 'author'; author.textContent = book.author;
  const id = document.createElement('div'); id.className = 'book-id-badge'; id.textContent = `ID: ${book.id}`;
  const snippet = document.createElement('p'); snippet.className = 'book-snippet'; snippet.textContent = book.description;
  const actions = document.createElement('div'); actions.className = 'card-actions';
  const details = document.createElement('a'); details.className = 'details-action-btn'; details.href = `book-details.html?id=${encodeURIComponent(book.id)}`; details.textContent = 'Details'; actions.append(details);
  if (options.borrowAction) { const borrow = document.createElement('a'); borrow.className = `borrow-action-btn${book.status !== 'Available' ? ' disabled' : ''}`; borrow.href = `book-details.html?id=${encodeURIComponent(book.id)}`; borrow.textContent = book.status === 'Available' ? 'Borrow Book' : 'Borrowed'; if (book.status !== 'Available') borrow.setAttribute('aria-disabled', 'true'); actions.append(borrow); }
  if (options.returnAction) { const ret = document.createElement('button'); ret.className = 'return-button'; ret.dataset.return = String(book.id); ret.textContent = 'Return book ↗'; actions.append(ret); }
  info.append(topline, title, author, id, snippet, actions); card.append(visual, info); return card;
}
function showMessage(container, message, className = 'storage-empty-state') { const p = document.createElement('p'); p.className = className; p.textContent = message; container.append(p); }
