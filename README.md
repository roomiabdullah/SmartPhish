# SmartPhish Reporter

**Automated Phishing Incident Reporting and Analysis System**

A cybersecurity-focused web application for reporting, reviewing, and analyzing phishing incidents. Built with Django + React.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, Chart.js |
| Backend | Django 6, Django REST Framework, SimpleJWT |
| Database | SQLite (dev) |
| Deployment | Docker, Docker Compose |

---

## Quick Start (Local Development)

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py shell < seed_data.py    # Load demo data
python manage.py runserver               # http://localhost:8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                              # http://localhost:5173
```

### 3. Login with demo accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@smartphish.com | admin123 |
| Analyst | analyst@smartphish.com | analyst123 |
| User | user@smartphish.com | user123! |

---

## Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/api/

---

## Project Structure

```
smartphish-reporter/
├── backend/           # Django API server
│   ├── accounts/      # User auth + RBAC
│   ├── reports/       # Phishing reports + attachments + notes
│   ├── dashboard/     # Analytics + audit logs + notifications
│   ├── smartphish/    # Django project settings
│   └── seed_data.py   # Demo data loader
├── frontend/          # React SPA
│   └── src/
│       ├── api/       # Axios service layer
│       ├── components/ # Reusable UI components
│       ├── contexts/  # Auth + Theme state
│       ├── pages/     # Page components
│       └── routes/    # Router + protected routes
├── docker-compose.yml
└── .env.example
```

---

## Features

- **User Roles**: User, Analyst, Admin with RBAC
- **Phishing Reports**: Submit, track, and manage incidents
- **File Uploads**: Evidence attachments with MIME validation
- **Investigation Notes**: Analyst commentary on incidents
- **Analytics Dashboard**: Chart.js visualizations (pie, bar)
- **Audit Logging**: Track system activity
- **Notifications**: In-app notification system
- **Dark/Light Mode**: Theme toggle with persistence
- **JWT Authentication**: Secure token-based auth with refresh

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/login/` | POST | JWT login |
| `/api/auth/register/` | POST | Create account |
| `/api/auth/profile/` | GET | Current user |
| `/api/reports/` | GET/POST | List/create reports |
| `/api/reports/{id}/` | GET/PATCH | Detail/update |
| `/api/reports/{id}/notes/` | GET/POST | Investigation notes |
| `/api/dashboard/stats/` | GET | Analytics summary |
| `/api/dashboard/charts/` | GET | Chart data |
| `/api/dashboard/audit-logs/` | GET | Audit trail |

---

## Security

- JWT authentication with token rotation
- Role-based access control (RBAC)
- Input validation on all endpoints
- File upload MIME type whitelist
- Rate limiting on auth endpoints
- Django security middleware (CSRF, XSS, clickjacking)
- Parameterized queries (SQL injection prevention)

---

## Testing

```bash
cd backend
python manage.py test --verbosity=2
```

11 tests covering authentication, authorization, and report CRUD.

---

## License

This project is for educational purposes — Software Requirements Engineering course.
