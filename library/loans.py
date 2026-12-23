from django.apps import apps
from django.contrib import messages
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.views.decorators.http import require_POST

from .permissions import role_required

Book = apps.get_model("library", "Book")


@role_required("user")
def my_books(request):
    books = Book.objects.filter(borrowed_by=request.user, status="Borrowed")
    books = books.order_by("-borrow_date", "title", "pk")
    return render(request, "library/my_books.html", {"books": books})


@role_required("user")
@require_POST
def borrow_book(request, pk):
    # If two readers click Borrow, only the first update can match.
    borrowed = Book.objects.filter(pk=pk, status="Available").update(
        status="Borrowed",
        borrowed_by=request.user,
        borrow_date=timezone.localdate(),
    )
    if borrowed:
        messages.success(request, "Book borrowed.")
    else:
        get_object_or_404(Book, pk=pk)
        messages.error(request, "This copy is already borrowed.")

    return redirect("book_detail", pk=pk)


@role_required("user")
@require_POST
def return_book(request, pk):
    returned = Book.objects.filter(
        pk=pk, status="Borrowed", borrowed_by=request.user
    ).update(status="Available", borrowed_by=None, borrow_date=None)
    if returned:
        messages.success(request, "Book returned.")
    else:
        get_object_or_404(Book, pk=pk)
        messages.error(request, "You can only return books you borrowed.")

    if request.POST.get("source") == "my_books":
        return redirect("my_books")
    return redirect("book_detail", pk=pk)
