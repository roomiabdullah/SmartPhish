"""
Dashboard — API Views
Analytics summary, chart data, audit logs, and notifications.
"""

from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from reports.models import Report
from accounts.permissions import IsAnalyst, IsAdmin
from .models import AuditLog, Notification
from .serializers import AuditLogSerializer, NotificationSerializer


class StatsView(APIView):
    """GET /api/dashboard/stats/ — Summary cards for the dashboard."""

    permission_classes = [IsAnalyst]

    def get(self, request):
        reports = Report.objects.all()
        return Response({
            "total_reports": reports.count(),
            "submitted": reports.filter(status="submitted").count(),
            "reviewing": reports.filter(status="reviewing").count(),
            "resolved": reports.filter(status="resolved").count(),
            "dismissed": reports.filter(status="dismissed").count(),
            "critical": reports.filter(severity="critical").count(),
            "high": reports.filter(severity="high").count(),
        })


class ChartDataView(APIView):
    """GET /api/dashboard/charts/ — Data for pie and bar charts."""

    permission_classes = [IsAnalyst]

    def get(self, request):
        reports = Report.objects.all()

        # Severity distribution (pie chart)
        severity_data = (
            reports.values("severity")
            .annotate(count=Count("id"))
            .order_by("severity")
        )

        # Status distribution (bar chart)
        status_data = (
            reports.values("status")
            .annotate(count=Count("id"))
            .order_by("status")
        )

        # Phishing type distribution
        type_data = (
            reports.values("phishing_type")
            .annotate(count=Count("id"))
            .order_by("phishing_type")
        )

        # Reports per day (last 30 days — line/bar trend)
        thirty_days_ago = timezone.now() - timedelta(days=30)
        trend_data = (
            reports.filter(created_at__gte=thirty_days_ago)
            .extra(select={"day": "date(created_at)"})
            .values("day")
            .annotate(count=Count("id"))
            .order_by("day")
        )

        return Response({
            "severity": list(severity_data),
            "status": list(status_data),
            "phishing_type": list(type_data),
            "trend": list(trend_data),
        })


class AuditLogListView(generics.ListAPIView):
    """GET /api/dashboard/audit-logs/ — Admin-only audit log list."""

    serializer_class = AuditLogSerializer
    permission_classes = [IsAdmin]
    queryset = AuditLog.objects.select_related("user").all()


class NotificationListView(generics.ListAPIView):
    """GET /api/dashboard/notifications/ — Current user's notifications."""

    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)


class MarkNotificationsReadView(APIView):
    """POST /api/dashboard/notifications/read/ — Mark all as read."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        count = Notification.objects.filter(
            user=request.user, is_read=False
        ).update(is_read=True)
        return Response({"marked_read": count})
