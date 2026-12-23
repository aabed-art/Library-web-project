THE READING ROOM - ONLINE LIBRARY
IS231 Web Technology | Project 2 | Phase 3

Borrowing and returning books

Open a book in the catalogue and click Borrow Book. It will appear in
My Borrowed Books with the date you borrowed it. You can return it from
either page. If someone else has the copy, neither button appears.

Each Book row is one copy. Two readers can borrow the same title if the
library has two copies. There are no due dates or limits on how many
different copies a reader can borrow.

Running the tests

The repo still has the Phase 2 pages. To test the Django part on its own
with Python 3.12 and Django 5.2.20, run these commands in PowerShell.

    python -m venv .venv
    .\.venv\Scripts\python -m pip install -r loan_tests/requirements.txt
    .\.venv\Scripts\python -m django test library --settings=loan_tests.settings

loan_tests supplies a temporary SQLite database, users, books and page
routes. The tests include two readers trying to borrow one copy at once.

Connecting the pages

1. Copy the library files into the team's library app. Put templates and
   static next to manage.py. Leave loan_tests out of the main project.
2. Add this line to urlpatterns in config/urls.py using django.urls.include.

       path("", include("library.loan_urls")),

3. In settings.py, add BASE_DIR / "templates" to the template DIRS and
   BASE_DIR / "static" to STATICFILES_DIRS. Set LOGIN_URL and
   LOGOUT_REDIRECT_URL to "login" and SESSION_EXPIRE_AT_BROWSER_CLOSE to True.
4. Each page extends base.html and fills the content block. The base loads
   the CSS, includes _navbar.html and displays Django messages.
5. Pass the book to the details template as book. Put the buttons outside
   any other form using this line.

       {% include "library/_loan_actions.html" %}

URLs

    my_books          GET    /my-books/
    borrow_book       POST   /books/<pk>/borrow/
    return_book       POST   /books/<pk>/return/

The other pages need these URL names.

    home              /
    signup            /accounts/signup/
    login             /accounts/login/
    logout            /accounts/logout/    (POST)
    catalogue         /books/
    book_detail       /books/<pk>/
    admin_dashboard   /manage/books/
    add_book          /manage/books/new/
    edit_book         /manage/books/<pk>/edit/
    delete_book       /manage/books/<pk>/delete/    (POST)

Data and checks

User extends AbstractUser and adds role (user or admin). Book has id,
title, author, category, description, status, borrowed_by and borrow_date.
The test model uses PROTECT on borrowed_by so a reader with a borrowed
book cannot be deleted. Dates use the server's local date.

The forms send a POST with a CSRF token. The book ID comes from the URL
and the borrower comes from request.user. Guests go to login. Admins get
403 on reader pages. A missing book gives 404.

In library/loans.py, borrowing only updates a copy if it is still Available.
If two readers click at once, the second update changes zero rows. Only the
current borrower can return a Borrowed copy. Returning it clears borrowed_by
and borrow_date and sets the status to Available. The admin form leaves
these fields out.

Running the full project after merging

    python -m pip install -r requirements.txt
    python manage.py migrate
    python manage.py test
    python manage.py runserver

The team database and forms are still pending. Add the demo logins and
confirm the following rules against the final code before submission.

Form          Browser                         Django
Sign-up       Username 3-20, letters, digits  clean_username and clean_email
              or underscore. Email required.  check duplicates ignoring case.
              JS checks availability and      UserCreationForm checks the role
              matching passwords.             and matching passwords.
Password      At least 8 characters, upper    Custom password validator checks
              and lower case and a digit.     the same rules.
Login         Both fields required.           AuthenticationForm checks both.
Add/edit      Title 2-100, description        ModelForm checks lengths, author
              20-500, category required.      pattern and category choices.
              Author allows letters, spaces,
              dots and hyphens.
Search        Optional title, author and      Search form checks the category.
              category sent with GET.         All filled filters apply together.
