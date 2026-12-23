from django.urls import path

from . import loans

urlpatterns = [
    path("my-books/", loans.my_books, name="my_books"),
    path("books/<int:pk>/borrow/", loans.borrow_book, name="borrow_book"),
    path("books/<int:pk>/return/", loans.return_book, name="return_book"),
]
