"""
Dashboard — URL Routes
"""

from django.urls import path
from . import views

urlpatterns = [
    path("stats/", views.StatsView.as_view(), name="stats"),
    path("charts/", views.ChartDataView.as_view(), name="charts"),
    path("audit-logs/", views.AuditLogListView.as_view(), name="audit-logs"),
    path("notifications/", views.NotificationListView.as_view(), name="notifications"),
    path(
        "notifications/read/",
        views.MarkNotificationsReadView.as_view(),
        name="notifications-read",
    ),
]
