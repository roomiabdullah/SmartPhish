"""
Dashboard — Models
AuditLog and Notification models.
Consolidated here to keep the project simple (instead of separate apps).
"""

from django.db import models
from django.conf import settings


class AuditLog(models.Model):
    """Tracks important user actions for security auditing."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="audit_logs",
    )
    action = models.CharField(max_length=100)
    resource_type = models.CharField(max_length=50, help_text="e.g. report, user")
    resource_id = models.CharField(max_length=50, blank=True, default="")
    details = models.TextField(blank=True, default="")
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-timestamp"]

    def __str__(self):
        return f"{self.user} — {self.action} — {self.timestamp}"

    @classmethod
    def log(cls, user, action, resource_type="", resource_id="", details="", ip_address=None):
        """Convenience method to create audit log entries."""
        return cls.objects.create(
            user=user,
            action=action,
            resource_type=resource_type,
            resource_id=str(resource_id),
            details=details,
            ip_address=ip_address,
        )


class Notification(models.Model):
    """In-app notifications for users."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        status = "read" if self.is_read else "unread"
        return f"[{status}] {self.title} → {self.user.username}"
