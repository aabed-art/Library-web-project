from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from django.apps import apps
from django.contrib.auth import get_user_model
from django.db import connection, connections
from django.test import Client, TransactionTestCase
from django.urls import reverse
from django.utils import timezone

Book = apps.get_model("library", "Book")
User = get_user_model()


class ConcurrentBorrowTests(TransactionTestCase):
    def test_two_simultaneous_borrows_have_one_winner(self):
        if connection.vendor == "sqlite" and connection.creation.is_in_memory_db(
            connection.settings_dict["NAME"]
        ):
            self.skipTest("Concurrent requests need a file-backed SQLite test database.")

        book = Book.objects.create(
            title="One copy", author="Test Author", category="Fiction",
            description="Two readers request this copy.",
        )
        url = reverse("borrow_book", args=[book.pk])
        readers = [
            User.objects.create_user(username=name, email=f"{name}@example.org", role="user")
            for name in ("ann", "lee")
        ]
        clients = [Client(), Client()]
        for client, reader in zip(clients, readers):
            client.force_login(reader)
        ready = Barrier(2, timeout=10)

        def borrow(client):
            try:
                ready.wait()
                return client.post(url, follow=True)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(borrow, clients))

        book.refresh_from_db()
        self.assertEqual(book.status, "Borrowed")
        self.assertEqual(book.borrow_date, timezone.localdate())
        self.assertIn(book.borrowed_by, readers)
        for reader, result in zip(readers, results):
            message = "Book borrowed." if reader == book.borrowed_by else "already borrowed"
            self.assertContains(result, message)
