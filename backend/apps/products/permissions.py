from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminOrReadOnly(BasePermission):
    """
    Read access: everyone
    Write access: admin users only (role='admin' or is_staff=True or is_superuser=True)
    """
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return (
            request.user
            and request.user.is_authenticated
            and (
                request.user.is_superuser 
                or request.user.is_staff 
                or getattr(request.user, 'role', None) == 'admin'
            )
        )
