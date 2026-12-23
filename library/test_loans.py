from django.apps import apps
from django.contrib.auth import get_user_model
from django.contrib.staticfiles import finders
from django.test import Client, TestCase
from django.urls import reverse
from django.utils import timezone

Book = apps.get_model("library", "Book")
User = get_user_model()


class LoanTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.reader = User.objects.create_user(username="reader", email="a@example.org", role="user")
        cls.other = User.objects.create_user(username="second", email="b@example.org", role="user")
        cls.admin = User.objects.create_user(username="manager", email="c@example.org", role="admin")
        cls.book = Book.objects.create(
            title="The Secret Garden", author="Frances Hodgson Burnett",
            category="Classics", description="A child discovers a hidden garden.",
        )
        cls.detail_url = reverse("book_detail", args=[cls.book.pk])
        cls.borrow_url = reverse("borrow_book", args=[cls.book.pk])
        cls.return_url = reverse("return_book", args=[cls.book.pk])
        cls.shelf_url = reverse("my_books")

    def setUp(self):
        self.client.force_login(self.reader)

    def assert_loan(self, borrower):
        self.book.refresh_from_db()
        self.assertEqual(self.book.borrowed_by, borrower)
        self.assertEqual(self.book.status, "Borrowed" if borrower else "Available")
        self.assertEqual(self.book.borrow_date, timezone.localdate() if borrower else None)

    def test_detail_borrow_and_return(self):
        page = self.client.get(self.detail_url)
        self.assertContains(page, f'action="{self.borrow_url}"')
        self.assertNotContains(page, f'action="{self.return_url}"')
        result = self.client.post(self.borrow_url, {
            "borrowed_by": self.other.pk, "borrow_date": "2000-01-01", "status": "Available"
        }, follow=True)
        self.assertRedirects(result, self.detail_url)
        self.assertContains(result, "Book borrowed.")
        self.assertContains(result, f'action="{self.return_url}"')
        self.assertNotContains(result, f'action="{self.borrow_url}"')
        self.assert_loan(self.reader)

        result = self.client.post(self.return_url, {"source": "https://example.org/"}, follow=True)
        self.assertRedirects(result, self.detail_url)
        self.assertContains(result, "Book returned.")
        self.assert_loan(None)

    def test_return_from_my_books(self):
        self.client.post(self.borrow_url)
        Book.objects.create(
            title="Somebody else's loan", author="Another Author", category="Fiction",
            description="Another reader has this copy.", borrowed_by=self.other,
            status="Borrowed", borrow_date=timezone.localdate(),
        )
        page = self.client.get(self.shelf_url)
        self.assertContains(page, self.book.title)
        self.assertNotContains(page, "Another Author")
        self.assertContains(page, f'datetime="{timezone.localdate()}"')
        self.assertContains(page, f'action="{self.return_url}"', count=1)
        self.assertContains(page, 'name="source" value="my_books"')
        result = self.client.post(self.return_url, {"source": "my_books"}, follow=True)
        self.assertRedirects(result, self.shelf_url)
        self.assertContains(result, "Your shelf is empty")
        self.assertNotContains(result, self.book.title)
        self.assert_loan(None)

    def test_borrow_from_an_old_page(self):
        second = Client()
        second.force_login(self.other)
        for client in (self.client, second):
            self.assertContains(client.get(self.detail_url), f'action="{self.borrow_url}"')
        self.client.post(self.borrow_url)
        result = second.post(self.borrow_url, follow=True)
        self.assertContains(result, "already borrowed")
        self.assertNotContains(result, f'action="{self.borrow_url}"')
        self.assertNotContains(result, f'action="{self.return_url}"')
        self.assertNotContains(second.get(self.shelf_url), self.book.title)
        self.assert_loan(self.reader)

    def test_only_borrower_can_return(self):
        self.client.post(self.borrow_url)
        self.client.force_login(self.other)
        result = self.client.post(self.return_url, {"borrowed_by": self.reader.pk}, follow=True)
        self.assertContains(result, "You can only return books you borrowed.")
        self.assert_loan(self.reader)

    def test_double_borrow_and_double_return(self):
        self.client.post(self.borrow_url)
        self.assertContains(self.client.post(self.borrow_url, follow=True), "already borrowed")
        self.assert_loan(self.reader)
        self.client.post(self.return_url)
        result = self.client.post(self.return_url, follow=True)
        self.assertContains(result, "You can only return books you borrowed.")
        self.assert_loan(None)

    def test_missing_copy_is_404(self):
        self.book.delete()
        for url in (self.borrow_url, self.return_url):
            self.assertEqual(self.client.post(url).status_code, 404)

    def test_duplicate_titles_are_independent_copies(self):
        copy = Book.objects.create(
            title=self.book.title, author=self.book.author, category=self.book.category,
            description=self.book.description,
        )
        self.client.post(self.borrow_url)
        self.client.force_login(self.other)
        self.client.post(reverse("borrow_book", args=[copy.pk]))
        copy.refresh_from_db()
        self.assertEqual(copy.borrowed_by, self.other)
        self.assert_loan(self.reader)

    def test_return_after_someone_else_borrows(self):
        self.client.post(self.borrow_url)
        self.client.post(self.return_url)
        second = Client()
        second.force_login(self.other)
        second.post(self.borrow_url)
        self.client.post(self.return_url, {"source": "my_books"})
        self.assert_loan(self.other)

    def test_guest_and_admin_access(self):
        self.client.logout()
        login = reverse("login")
        for url in (self.shelf_url, self.borrow_url, self.return_url):
            response = self.client.get(url) if url == self.shelf_url else self.client.post(url)
            self.assertRedirects(response, f"{login}?next={url}", fetch_redirect_response=False)

        self.client.force_login(self.admin)
        self.assertEqual(self.client.get(self.shelf_url).status_code, 403)
        for url in (self.borrow_url, self.return_url):
            self.assertEqual(self.client.post(url).status_code, 403)
        self.assert_loan(None)

    def test_actions_and_logout_require_post_and_csrf(self):
        browser = Client(enforce_csrf_checks=True)
        browser.force_login(self.reader)
        for url in (self.borrow_url, self.return_url, reverse("logout")):
            self.assertEqual(browser.get(url).status_code, 405)
            self.assertEqual(browser.post(url).status_code, 403)
        self.assert_loan(None)
        page = browser.get(self.detail_url)
        self.assertContains(page, 'name="csrfmiddlewaretoken"', count=2)
        token = browser.cookies["csrftoken"].value
        for url in (self.borrow_url, self.return_url):
            self.assertRedirects(browser.post(url, {"csrfmiddlewaretoken": token}), self.detail_url)
        result = browser.post(reverse("logout"), {"csrfmiddlewaretoken": token}, follow=True)
        self.assertRedirects(result, reverse("login"))
        self.assertContains(result, reverse("signup"))
        self.assertNotContains(result, self.shelf_url)
        self.assert_loan(None)

    def test_navbar_by_role(self):
        for path in ("css/style.css", "css/library.css"):
            self.assertIsNotNone(finders.find(path))
        self.client.logout()
        for person, visible, hidden in (
            (None, ["login", "signup"], ["logout", "catalogue", "my_books", "admin_dashboard", "add_book"]),
            (self.reader, ["catalogue", "my_books", "logout"], ["admin_dashboard", "add_book", "signup"]),
            (self.admin, ["admin_dashboard", "add_book", "logout"], ["catalogue", "my_books", "signup"]),
        ):
            if person:
                self.client.force_login(person)
            response = self.client.get(reverse("home"))
            self.assertTemplateUsed(response, "base.html")
            self.assertTemplateUsed(response, "_navbar.html")
            self.assertContains(response, f'href="{reverse("home")}"')
            for name in visible:
                self.assertContains(response, f'"{reverse(name)}"')
            for name in hidden:
                self.assertNotContains(response, f'"{reverse(name)}"')

    def test_shelf_escapes_book_titles(self):
        self.book.title = "<b>Test title</b>"
        self.book.save()
        self.client.post(self.borrow_url)
        page = self.client.get(self.shelf_url)
        self.assertContains(page, "&lt;b&gt;Test title&lt;/b&gt;")
        self.assertNotContains(page, self.book.title)
