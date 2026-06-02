"""
Reports — Tests
Tests for report CRUD and role-based access.
"""

from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from .models import Report

User = get_user_model()


class ReportTests(TestCase):
    """Test suite for report endpoints."""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="user@test.com", username="user1",
            password="TestPass123!", first_name="Test", last_name="User",
            role="user",
        )
        self.analyst = User.objects.create_user(
            email="analyst@test.com", username="analyst1",
            password="TestPass123!", first_name="Test", last_name="Analyst",
            role="analyst",
        )
        self.report = Report.objects.create(
            title="Test Phishing Report",
            description="This is a test phishing report with enough detail.",
            phishing_type="email",
            reporter=self.user,
        )

    def test_user_can_create_report(self):
        """Test users can submit phishing reports."""
        self.client.force_authenticate(user=self.user)
        data = {
            "title": "New Phishing Email",
            "description": "Received a suspicious email from unknown sender asking for credentials.",
            "phishing_type": "email",
        }
        response = self.client.post("/api/reports/", data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_user_sees_own_reports_only(self):
        """Test users only see their own reports."""
        self.client.force_authenticate(user=self.user)
        response = self.client.get("/api/reports/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_analyst_sees_all_reports(self):
        """Test analysts can see all reports."""
        self.client.force_authenticate(user=self.analyst)
        response = self.client.get("/api/reports/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_user_cannot_update_report(self):
        """Test users cannot change report status."""
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            f"/api/reports/{self.report.id}/",
            {"status": "resolved"},
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_analyst_can_update_report(self):
        """Test analysts can change report status."""
        self.client.force_authenticate(user=self.analyst)
        response = self.client.patch(
            f"/api/reports/{self.report.id}/",
            {"status": "reviewing"},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_unauthenticated_cannot_access(self):
        """Test unauthenticated users cannot access reports."""
        response = self.client.get("/api/reports/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
