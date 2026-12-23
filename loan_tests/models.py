"""Only loaded by loan_tests.settings until the team supplies the real models."""
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    role = models.CharField(max_length=10)


class Book(models.Model):
    title = models.CharField(max_length=100)
    author = models.CharField(max_length=100)
    category = models.CharField(max_length=40)
    description = models.TextField()
    status = models.CharField(max_length=10, default="Available")
    borrowed_by = models.ForeignKey(User, on_delete=models.PROTECT, null=True)
    borrow_date = models.DateField(null=True)
