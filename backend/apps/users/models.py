from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):

    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('customer', 'Customer'),
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='customer'
    )

    phone = models.CharField(
        max_length=15,
        blank=True,
        null=True
    )

    avatar = models.URLField(
        blank=True,
        null=True,
        help_text="Cloudinary profile image URL"
    )

    is_blocked = models.BooleanField(
        default=False,
        help_text="Whether this user is blocked from accessing the platform"
    )

    block_reason = models.TextField(
        blank=True,
        null=True,
        help_text="Reason provided by admin for blocking this user"
    )

    notification_settings = models.JSONField(
        default=dict,
        blank=True,
        help_text="User notification preferences"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.username
