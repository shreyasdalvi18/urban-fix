# UrbanFix — Smart Civic Complaint Management System

UrbanFix is a full-stack civic complaint management platform designed to help citizens report local infrastructure and public-service issues while enabling municipal administrators to track, manage, and resolve complaints efficiently.

The platform supports complaint submission with photographs and geographic locations, role-based authentication, administrative complaint management, SLA monitoring, analytics, and AI-assisted complaint categorization.

## Features

### Citizen Portal
- Citizen registration and login.
- Submit civic complaints with title, description, and category.
- Attach photographs as complaint evidence.
- Select and submit complaint locations using an interactive map.
- Track submitted complaints and their current status.

### Admin Dashboard
- Secure administrator authentication.
- View and manage submitted complaints.
- Filter complaint queues by status.
- Review complaint details, photographs, and locations.
- Update complaint statuses.
- View dashboard analytics and complaint statistics.

### AI-Assisted Classification
- Separate Python FastAPI-based AI service.
- TF-IDF-based text classification prototype.
- Categorizes complaints into civic issue categories.
- Includes sample English, Hindi, and Marathi complaint inputs.

### Backend and Data Management
- REST API built with Spring Boot.
- Role-based access for citizens, administrators, and ward officers.
- PostgreSQL database with PostGIS spatial capabilities.
- Database versioning and migrations using Flyway.
- Redis integration.
- Complaint status and history management.
- SLA rules and scheduled overdue complaint checks.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Maps | MapLibre GL |
| Backend | Java, Spring Boot |
| Database | PostgreSQL, PostGIS |
| Caching / Data Store | Redis |
| AI Service | Python, FastAPI, scikit-learn, TF-IDF |
| Security | Spring Security, BCrypt, HTTP Sessions |
| Database Migrations | Flyway |
| Build Tools | Maven, npm |
| Version Control | Git, GitHub |
| Infrastructure | Docker |

## Architecture

UrbanFix uses a modular architecture with separate frontend, backend, database, and AI service components.

```text
                 CITIZEN / ADMIN
                        |
                        v
                Next.js Frontend
                        |
                        v
                Spring Boot REST API
                  /      |       \
                 /       |        \
                v        v         v
          PostgreSQL   Redis    AI Service
           + PostGIS             (FastAPI)
```

## Complaint Management Workflow

1. A citizen registers or logs in.
2. The citizen submits a complaint with its category, description, photograph, and location.
3. The backend validates and stores complaint information.
4. The complaint appears in the administrative dashboard.
5. Administrators review the complaint and update its status.
6. Citizens can track their complaints through the citizen portal.
7. SLA monitoring and dashboard analytics support administrative oversight.

## Project Structure

```text
urban-fix/
├── frontend/       # Next.js application
├── backend/        # Spring Boot REST API
├── ai-service/     # Python AI classification service
├── docs/           # Project documentation
└── README.md
```

## Local Development Requirements

- Java JDK compatible with the backend configuration.
- Node.js and npm.
- Python 3.
- Docker.
- PostgreSQL with PostGIS support.
- Redis.

### Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:3000

### Running the Backend

```bash
cd backend
./mvnw spring-boot:run
```

Backend API: http://localhost:8080/api/v1

Health check:

```text
GET /api/v1/ping
```

### AI Service

The AI service is maintained separately under `ai-service/`. Install its Python dependencies and start its FastAPI application using the service's configured entry point.

Health endpoint:

```text
GET /health
```

### Database and Configuration

Start PostgreSQL/PostGIS and Redis before launching the backend.

Configure local database credentials and other environment-specific settings in the backend configuration. Do not commit real passwords, API keys, or other secrets to GitHub.

Database schema changes are managed through Flyway migrations.

## Security

- Separate citizen and administrative authentication flows.
- Role-based authorization for administrative endpoints.
- Password hashing using BCrypt.
- Session-based authentication.
- Protected complaint-management and analytics endpoints.

## Project Status

The core citizen and administrative workflows have been implemented and tested locally, including complaint submission, photo upload, authentication, complaint management, and dashboard analytics.

This repository represents a local development project and is not presented as a production deployment.

## Learning Outcomes

Through UrbanFix, I worked with:

- Full-stack application development.
- REST API design and integration.
- Authentication and role-based authorization.
- Relational database design and migrations.
- Geospatial data and interactive maps.
- File upload and retrieval.
- Python-based machine learning integration.
- Docker-based local development.
- Git version control and GitHub collaboration workflows.

## Author

Developed as an academic and practical full-stack software engineering project.

**UrbanFix — Making civic issue reporting smarter and more accessible.**
