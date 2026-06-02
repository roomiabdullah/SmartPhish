"""
Reports — API Views
CRUD for phishing reports, file uploads, and investigation notes.
Role-based filtering: users see own reports, analysts/admins see all.
"""

import mimetypes
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404

from .models import Report, Attachment, InvestigationNote
from .serializers import (
    ReportSerializer,
    ReportCreateSerializer,
    ReportUpdateSerializer,
    AttachmentUploadSerializer,
    AttachmentSerializer,
    InvestigationNoteSerializer,
)
from accounts.permissions import IsAnalyst


class ReportListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/reports/ — List reports (filtered by role)
    POST /api/reports/ — Submit a new phishing report
    """
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ReportCreateSerializer
        return ReportSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = Report.objects.select_related("reporter", "assigned_analyst")

        # Users see only their own reports; analysts/admins see all
        if user.role == "user":
            queryset = queryset.filter(reporter=user)

        # Optional filters via query params
        params = self.request.query_params
        if params.get("status"):
            queryset = queryset.filter(status=params["status"])
        if params.get("severity"):
            queryset = queryset.filter(severity=params["severity"])
        if params.get("phishing_type"):
            queryset = queryset.filter(phishing_type=params["phishing_type"])
        if params.get("search"):
            queryset = queryset.filter(title__icontains=params["search"])

        return queryset

    def perform_create(self, serializer):
        serializer.save(reporter=self.request.user)


class ReportDetailView(generics.RetrieveUpdateAPIView):
    """
    GET   /api/reports/<id>/ — Report detail
    PATCH /api/reports/<id>/ — Update status/severity (analyst/admin only)
    """
    permission_classes = [IsAuthenticated]
    queryset = Report.objects.select_related("reporter", "assigned_analyst")

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return ReportUpdateSerializer
        return ReportSerializer

    def update(self, request, *args, **kwargs):
        # Only analysts/admins can update reports
        if request.user.role == "user":
            return Response(
                {"detail": "You do not have permission to update reports."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().update(request, *args, **kwargs)


class AttachmentUploadView(generics.CreateAPIView):
    """POST /api/reports/<report_id>/attachments/ — Upload evidence file."""

    serializer_class = AttachmentUploadSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def create(self, request, report_id):
        report = get_object_or_404(Report, id=report_id)

        # Only the reporter can upload attachments
        if report.reporter != request.user:
            return Response(
                {"detail": "Only the report owner can upload attachments."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        uploaded_file = serializer.validated_data["file"]
        mime_type, _ = mimetypes.guess_type(uploaded_file.name)

        attachment = Attachment.objects.create(
            report=report,
            file=uploaded_file,
            original_name=uploaded_file.name,
            mime_type=mime_type or "application/octet-stream",
            file_size=uploaded_file.size,
        )

        return Response(
            AttachmentSerializer(attachment).data,
            status=status.HTTP_201_CREATED,
        )


class InvestigationNoteListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/reports/<report_id>/notes/ — List notes for a report
    POST /api/reports/<report_id>/notes/ — Add investigation note
    """
    serializer_class = InvestigationNoteSerializer
    permission_classes = [IsAnalyst]

    def get_queryset(self):
        return InvestigationNote.objects.filter(
            report_id=self.kwargs["report_id"]
        ).select_related("analyst")

    def perform_create(self, serializer):
        report = get_object_or_404(Report, id=self.kwargs["report_id"])
        serializer.save(report=report, analyst=self.request.user)
