

from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """
    Allows access to active staff members.
    """

    message = "Staff access is required."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.is_staff
        )


class IsAdministrator(BasePermission):
    """
    Allows access only to active superusers.
    """

    message = "Administrator access is required."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.is_superuser
        )
