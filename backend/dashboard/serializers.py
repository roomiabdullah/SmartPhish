"""
Dashboard — Serializers
"""

from rest_framework import serializers
from .models import AuditLog, Notification


class AuditLogSerializer(serializers.ModelSerializer):
    """Read-only audit log serializer."""

    username = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog
        fields = [
            "id", "user", "username", "action", "resource_type",
            "resource_id", "details", "ip_address", "timestamp",
        ]
        read_only_fields = fields

    def get_username(self, obj):
        return obj.user.username if obj.user else "system"


class NotificationSerializer(serializers.ModelSerializer):
    """Notification serializer."""

    class Meta:
        model = Notification
        fields = ["id", "title", "message", "is_read", "created_at"]
        read_only_fields = ["id", "title", "message", "created_at"]
