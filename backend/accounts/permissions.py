"""
Accounts — RBAC Permission Classes
Simple role-based permission checks for DRF views.
"""

from rest_framework.permissions import BasePermission


class IsUser(BasePermission):
    """Allow any authenticated user."""
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated


class IsAnalyst(BasePermission):
    """Allow analysts and admins only."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in ("analyst", "admin")
        )


class IsAdmin(BasePermission):
    """Allow admins only."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "admin"
        )
