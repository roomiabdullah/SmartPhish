"""Reports — Admin Registration"""

from django.contrib import admin
from .models import Report, Attachment, InvestigationNote


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ["title", "phishing_type", "severity", "status", "reporter", "created_at"]
    list_filter = ["status", "severity", "phishing_type"]
    search_fields = ["title", "description"]


@admin.register(Attachment)
class AttachmentAdmin(admin.ModelAdmin):
    list_display = ["original_name", "mime_type", "file_size", "report", "uploaded_at"]


@admin.register(InvestigationNote)
class InvestigationNoteAdmin(admin.ModelAdmin):
    list_display = ["report", "analyst", "created_at"]
