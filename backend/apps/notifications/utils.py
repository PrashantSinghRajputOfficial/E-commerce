"""
Utility to create notifications for admins and/or specific users.
"""
from django.contrib.auth import get_user_model


def notify_admins(title: str, message: str, notif_type: str = 'system'):
    """Create a notification for every admin/staff user."""
    from .models import Notification
    User = get_user_model()
    admins = User.objects.filter(is_staff=True) | User.objects.filter(role='admin')
    admins = admins.distinct()
    for admin in admins:
        Notification.objects.create(
            user=admin,
            title=title,
            message=message,
            notif_type=notif_type,
        )


def notify_user(user, title: str, message: str, notif_type: str = 'system'):
    """Create a notification for a specific customer."""
    from .models import Notification
    Notification.objects.create(
        user=user,
        title=title,
        message=message,
        notif_type=notif_type,
    )
