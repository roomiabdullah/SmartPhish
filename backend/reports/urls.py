"""
Reports — URL Routes
"""

from django.urls import path
from . import views

urlpatterns = [
    path("", views.ReportListCreateView.as_view(), name="report-list-create"),
    path("<int:pk>/", views.ReportDetailView.as_view(), name="report-detail"),
    path(
        "<int:report_id>/attachments/",
        views.AttachmentUploadView.as_view(),
        name="attachment-upload",
    ),
    path(
        "<int:report_id>/notes/",
        views.InvestigationNoteListCreateView.as_view(),
        name="note-list-create",
    ),
]
