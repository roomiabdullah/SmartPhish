"""
Reports — Serializers
Handles validation and serialization for reports, attachments, and notes.
"""

import mimetypes
from rest_framework import serializers
from .models import Report, Attachment, InvestigationNote


class AttachmentSerializer(serializers.ModelSerializer):
    """Read-only attachment representation."""

    class Meta:
        model = Attachment
        fields = ["id", "file", "original_name", "mime_type", "file_size", "uploaded_at"]
        read_only_fields = fields


class AttachmentUploadSerializer(serializers.Serializer):
    """Validates file uploads — MIME type whitelist + size limit."""

    file = serializers.FileField()

    def validate_file(self, value):
        # Check file size (5MB max)
        if value.size > Attachment.MAX_FILE_SIZE:
            raise serializers.ValidationError(
                f"File size exceeds 5MB limit. Got {value.size / 1024 / 1024:.1f}MB."
            )

        # Check MIME type
        mime_type, _ = mimetypes.guess_type(value.name)
        if mime_type not in Attachment.ALLOWED_MIME_TYPES:
            raise serializers.ValidationError(
                f"File type '{mime_type}' is not allowed. "
                f"Allowed types: {', '.join(Attachment.ALLOWED_MIME_TYPES)}"
            )

        return value


class InvestigationNoteSerializer(serializers.ModelSerializer):
    """Investigation note with analyst info."""

    analyst_name = serializers.SerializerMethodField()

    class Meta:
        model = InvestigationNote
        fields = ["id", "content", "analyst", "analyst_name", "created_at"]
        read_only_fields = ["id", "analyst", "analyst_name", "created_at"]

    def get_analyst_name(self, obj):
        return f"{obj.analyst.first_name} {obj.analyst.last_name}"


class ReportSerializer(serializers.ModelSerializer):
    """Full report representation with nested attachments and reporter info."""

    reporter_name = serializers.SerializerMethodField()
    analyst_name = serializers.SerializerMethodField()
    attachments = AttachmentSerializer(many=True, read_only=True)

    class Meta:
        model = Report
        fields = [
            "id", "title", "description", "phishing_type", "severity",
            "status", "suspicious_url", "sender_email",
            "reporter", "reporter_name",
            "assigned_analyst", "analyst_name",
            "attachments", "created_at", "updated_at",
        ]
        read_only_fields = [
            "id", "reporter", "reporter_name", "analyst_name",
            "attachments", "created_at", "updated_at",
        ]

    def get_reporter_name(self, obj):
        return f"{obj.reporter.first_name} {obj.reporter.last_name}"

    def get_analyst_name(self, obj):
        if obj.assigned_analyst:
            return f"{obj.assigned_analyst.first_name} {obj.assigned_analyst.last_name}"
        return None


class ReportCreateSerializer(serializers.ModelSerializer):
    """Validates new report submission — users can only set these fields."""

    class Meta:
        model = Report
        fields = [
            "title", "description", "phishing_type",
            "suspicious_url", "sender_email",
        ]

    def validate_title(self, value):
        if len(value.strip()) < 5:
            raise serializers.ValidationError("Title must be at least 5 characters.")
        return value.strip()

    def validate_description(self, value):
        if len(value.strip()) < 20:
            raise serializers.ValidationError(
                "Description must be at least 20 characters."
            )
        return value.strip()


class ReportUpdateSerializer(serializers.ModelSerializer):
    """Analyst/admin can update status, severity, and assignment."""

    class Meta:
        model = Report
        fields = ["status", "severity", "assigned_analyst"]
