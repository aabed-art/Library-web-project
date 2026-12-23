"""Stand-ins for named URLs still owned by other team members."""
from django.contrib.auth.views import LogoutView
from django.urls import include, path
from django.views.generic import DetailView, TemplateView

from .models import Book

page = TemplateView.as_view(template_name="base.html")
detail = DetailView.as_view(model=Book, template_name="loan_test_detail.html")

urlpatterns = [
    path("", include("library.loan_urls")),
    path("", page, name="home"),
    path("accounts/login/", page, name="login"),
    path("accounts/signup/", page, name="signup"),
    path("accounts/logout/", LogoutView.as_view(), name="logout"),
    path("books/", page, name="catalogue"),
    path("books/<int:pk>/", detail, name="book_detail"),
    path("manage/books/", page, name="admin_dashboard"),
    path("manage/books/new/", page, name="add_book"),
]
