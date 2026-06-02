"""
Reports — Models
Report, Attachment, and InvestigationNote models.
Core data layer for the phishing incident workflow.
"""

from django.db import models
from django.conf import settings


class Report(models.Model):
    """A phishing incident report submitted by a user."""

    class PhishingType(models.TextChoices):
        EMAIL = "email", "Phishing Email"
        URL = "url", "Malicious URL"
        ATTACHMENT = "attachment", "Suspicious Attachment"
        LOGIN_PAGE = "login_page", "Fake Login Page"
        OTHER = "other", "Other"

    class Severity(models.TextChoices):
        LOW = "low", "Low"
        MEDIUM = "medium", "Medium"
        HIGH = "high", "High"
        CRITICAL = "critical", "Critical"

    class Status(models.TextChoices):
        SUBMITTED = "submitted", "Submitted"
        REVIEWING = "reviewing", "Under Review"
        RESOLVED = "resolved", "Resolved"
        DISMISSED = "dismissed", "Dismissed"

    # Core fields
    title = models.CharField(max_length=200)
    description = models.TextField()
    phishing_type = models.CharField(
        max_length=20, choices=PhishingType.choices, default=PhishingType.EMAIL
    )
    severity = models.CharField(
        max_length=10, choices=Severity.choices, default=Severity.MEDIUM
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.SUBMITTED
    )

    # Phishing details
    suspicious_url = models.URLField(blank=True, default="")
    sender_email = models.EmailField(blank=True, default="")

    # Relationships
    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="submitted_reports",
    )
    assigned_analyst = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_reports",
    )

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"[{self.get_status_display()}] {self.title}"


class Attachment(models.Model):
    """Evidence file attached to a phishing report."""

    ALLOWED_MIME_TYPES = [
        "image/jpeg", "image/png", "image/gif", "image/webp",
        "application/pdf",
        "text/plain",
    ]
    MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

    report = models.ForeignKey(
        Report, on_delete=models.CASCADE, related_name="attachments"
    )
    file = models.FileField(upload_to="attachments/%Y/%m/")
    original_name = models.CharField(max_length=255)
    mime_type = models.CharField(max_length=100)
    file_size = models.PositiveIntegerField(help_text="Size in bytes")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.original_name


class InvestigationNote(models.Model):
    """Notes added by analysts during incident investigation."""

    report = models.ForeignKey(
        Report, on_delete=models.CASCADE, related_name="notes"
    )
    analyst = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE
    )
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Note by {self.analyst.username} on Report #{self.report.id}"
