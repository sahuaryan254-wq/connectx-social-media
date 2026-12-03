"""Shared DRF permission classes."""
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsOwnerOrReadOnly(BasePermission):
    """Allow read access to any authenticated user; write only to owner or admin."""

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        owner = getattr(obj, "author", None) or getattr(obj, "user", None)
        return owner == request.user or getattr(request.user, "role", "") == "admin"


class IsAdminRole(BasePermission):
    """Allow access only to users with admin role or staff/superuser flags."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.is_superuser or user.is_staff or getattr(user, "role", "") == "admin")
        )
