"""
Seed Data Script — Creates demo users and sample phishing reports.

Run with: python manage.py shell < seed_data.py

Data is stored in: backend/db.sqlite3 (SQLite database)

Demo accounts created:
  - admin@smartphish.com / admin123 (Admin)
  - analyst@smartphish.com / analyst123 (Analyst)
  - user@smartphish.com / user123 (User)
"""

import os
import sys
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "smartphish.settings")
django.setup()

from django.contrib.auth import get_user_model
from reports.models import Report
from dashboard.models import AuditLog, Notification

User = get_user_model()

print("=" * 50)
print("SmartPhish Reporter — Seeding Demo Data")
print("=" * 50)

# ─── Create Users ─────────────────────────────────────────────
users_data = [
    {
        "email": "admin@smartphish.com",
        "username": "admin",
        "password": "admin123",
        "first_name": "Sarah",
        "last_name": "Mitchell",
        "role": "admin",
        "is_staff": True,
        "is_superuser": True,
    },
    {
        "email": "analyst@smartphish.com",
        "username": "analyst",
        "password": "analyst123",
        "first_name": "James",
        "last_name": "Cooper",
        "role": "analyst",
    },
    {
        "email": "user@smartphish.com",
        "username": "user1",
        "password": "user123!",
        "first_name": "Emily",
        "last_name": "Chen",
        "role": "user",
    },
]

created_users = {}
for data in users_data:
    password = data.pop("password")
    user, created = User.objects.get_or_create(
        email=data["email"],
        defaults=data,
    )
    if created:
        user.set_password(password)
        user.save()
        print(f"  ✓ Created {user.role}: {user.email}")
    else:
        print(f"  · Already exists: {user.email}")
    created_users[user.role] = user

regular_user = created_users.get("user")
analyst = created_users.get("analyst")
admin = created_users.get("admin")

# ─── Create Sample Reports ────────────────────────────────────
reports_data = [
    {
        "title": "Suspicious PayPal Password Reset Email",
        "description": "Received an email claiming my PayPal account was compromised. The sender address was support@paypa1-security.com with a '1' instead of 'l'. Contains a link to a fake login page.",
        "phishing_type": "email",
        "severity": "high",
        "status": "submitted",
        "suspicious_url": "http://paypa1-security.com/reset",
        "sender_email": "support@paypa1-security.com",
        "reporter": regular_user,
    },
    {
        "title": "Fake Microsoft Teams Login Page",
        "description": "Found a link in our team chat that redirects to a fake Microsoft Teams login page. The URL looks similar to the real one but uses 'microsoftt-teams.com' with double 't'. The page asks for corporate credentials.",
        "phishing_type": "login_page",
        "severity": "critical",
        "status": "reviewing",
        "suspicious_url": "https://microsoftt-teams.com/login",
        "reporter": regular_user,
        "assigned_analyst": analyst,
    },
    {
        "title": "Invoice PDF with Embedded Macro",
        "description": "Received an unexpected invoice from an unknown vendor. The PDF attachment prompts to enable macros when opened. Sender domain does not match the company name in the invoice.",
        "phishing_type": "attachment",
        "severity": "high",
        "status": "reviewing",
        "sender_email": "billing@unkn0wn-vendor.net",
        "reporter": regular_user,
        "assigned_analyst": analyst,
    },
    {
        "title": "CEO Gift Card Scam Email",
        "description": "Email appearing to be from our CEO asking me to purchase gift cards urgently. The email address is slightly different from the real one. Classic business email compromise attempt.",
        "phishing_type": "email",
        "severity": "medium",
        "status": "resolved",
        "sender_email": "ceo.name@company-corp.com",
        "reporter": regular_user,
        "assigned_analyst": analyst,
    },
    {
        "title": "Suspicious LinkedIn Connection Request URL",
        "description": "Received a LinkedIn notification email with a button that links to a non-LinkedIn domain. The URL redirects through multiple shorteners before landing on a credential harvesting page.",
        "phishing_type": "url",
        "severity": "medium",
        "status": "submitted",
        "suspicious_url": "http://bit.ly/3xyz-linked-in-verify",
        "reporter": regular_user,
    },
    {
        "title": "Fake Bank Account Verification",
        "description": "SMS received with a link to verify bank account details. The link goes to a domain that mimics the bank's website but has a different TLD (.net instead of .com).",
        "phishing_type": "url",
        "severity": "high",
        "status": "submitted",
        "suspicious_url": "https://my-bank-verify.net/account",
        "reporter": regular_user,
    },
    {
        "title": "IT Support Password Reset Phishing",
        "description": "Email from 'IT Support' asking to reset password through an external link. Our IT department confirmed they did not send this email. The link leads to a cloned password reset form.",
        "phishing_type": "login_page",
        "severity": "critical",
        "status": "resolved",
        "suspicious_url": "http://it-helpdesk-reset.com/password",
        "sender_email": "itsupport@company-helpdesk.xyz",
        "reporter": regular_user,
        "assigned_analyst": analyst,
    },
    {
        "title": "Malicious Excel Spreadsheet Attachment",
        "description": "Received a spreadsheet claiming to be a salary review document. When opened, it attempts to download additional files from an external server. Flagged by endpoint protection.",
        "phishing_type": "attachment",
        "severity": "medium",
        "status": "dismissed",
        "sender_email": "hr.department@company-hr.org",
        "reporter": regular_user,
    },
    {
        "title": "Fake Shipping Notification from DHL",
        "description": "Email claiming a package delivery failed and requesting payment for re-delivery. Contains a tracking link that goes to a phishing site collecting credit card information.",
        "phishing_type": "email",
        "severity": "low",
        "status": "resolved",
        "suspicious_url": "http://dhl-tracking-delivery.com/pay",
        "sender_email": "noreply@dhl-deliverystatus.com",
        "reporter": regular_user,
        "assigned_analyst": analyst,
    },
    {
        "title": "Cryptocurrency Wallet Phishing Site",
        "description": "Discovered a website impersonating MetaMask wallet interface. The site asks users to enter their seed phrase for 'wallet recovery'. Reported by employee who almost entered credentials.",
        "phishing_type": "login_page",
        "severity": "critical",
        "status": "reviewing",
        "suspicious_url": "https://metamask-wallet-recover.io",
        "reporter": regular_user,
        "assigned_analyst": analyst,
    },
]

for data in reports_data:
    report, created = Report.objects.get_or_create(
        title=data["title"],
        defaults=data,
    )
    if created:
        print(f"  ✓ Created report: {report.title[:50]}...")
    else:
        print(f"  · Already exists: {report.title[:50]}...")

# ─── Create Sample Notifications ──────────────────────────────
if regular_user:
    notifications = [
        {
            "user": regular_user,
            "title": "Report Received",
            "message": "Your phishing report 'Suspicious PayPal Password Reset Email' has been received and is pending review.",
        },
        {
            "user": regular_user,
            "title": "Report Under Review",
            "message": "Your report 'Fake Microsoft Teams Login Page' is now being reviewed by an analyst.",
        },
    ]
    for n in notifications:
        Notification.objects.get_or_create(title=n["title"], user=n["user"], defaults=n)

# ─── Create Sample Audit Logs ─────────────────────────────────
if admin:
    AuditLog.log(admin, "login", "user", admin.id, "Admin logged in")
    AuditLog.log(analyst, "login", "user", analyst.id, "Analyst logged in")
    AuditLog.log(analyst, "status_change", "report", "2", "Status changed to reviewing")

print()
print("=" * 50)
print("✓ Seed data complete!")
print()
print("Demo Accounts:")
print("  admin@smartphish.com    / admin123     (Admin)")
print("  analyst@smartphish.com  / analyst123   (Analyst)")
print("  user@smartphish.com     / user123!     (User)")
print()
print("Data stored in: backend/db.sqlite3")
print("=" * 50)
