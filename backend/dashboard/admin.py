"""Dashboard — Admin Registration"""

from django.contrib import admin
from .models import AuditLog, Notification


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ["user", "action", "resource_type", "timestamp"]
    list_filter = ["action", "resource_type"]
    readonly_fields = ["user", "action", "resource_type", "resource_id", "details", "ip_address", "timestamp"]


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ["user", "title", "is_read", "created_at"]
    list_filter = ["is_read"]
