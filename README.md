# MedLink – Telepsychiatry Platform

A multi-institution telepsychiatry web application starter for Amanuel Mental Specialized Hospital and other participating hospitals.

## Stack
- Frontend: React, TypeScript, Vite, Tailwind CSS, React Router, Lucide
- Backend: Node.js, Express, TypeScript, Zod
- Database: PostgreSQL + Prisma
- Planned integrations: LiveKit/WebRTC video, Socket.IO, S3-compatible private file storage

## Project structure
- `frontend` – doctor, admin and patient portals in one role-aware web application
  - `src/components/layout` – sidebar and top navigation bar
  - `src/components/dashboard` – dashboard panels and widgets
  - `src/pages` – role-specific home views and scaffolded module pages
  - `src/data` – navigation and starter mock data
  - `src/types` – frontend TypeScript interfaces
- `backend` – REST API
  - `src/config` – environment configuration
  - `src/routes` – Express route modules (`/api/health`, `/api/overview`, `/api/appointments`)
  - `src/app.ts` & `src/server.ts` – Express app factory and server entry point
  - `prisma` – PostgreSQL schema
- `packages/shared` – shared role and API types

## Quick start
Requirements: Node.js 20+, npm 10+, Docker Desktop.

1. Copy `.env.example` to `.env` in `backend`.
2. Start PostgreSQL: `docker compose up -d`.
3. Install dependencies from the project root: `npm install`.
4. Generate Prisma client and run migrations:
   `npm run db:generate`
   `npm run db:migrate`
5. Start frontend and API: `npm run dev`.

Frontend: http://localhost:5173  
API health: http://localhost:4000/api/health

## Important safety and deployment notes
This is a development starter, not a certified clinical system and not production-ready for real patient data. Before deployment, implement and independently test:
- hospital-specific tenant isolation on every query and background job
- MFA, secure session handling, account recovery and rate limiting
- encryption in transit and at rest, key management and backups
- immutable audit trails for access to clinical records
- consent, identity verification, retention and deletion policies
- clinician credential verification and clinical governance
- emergency escalation and local crisis-response workflows
- privacy, medical-record and telehealth compliance applicable in Ethiopia and each deployment jurisdiction
- penetration testing, disaster recovery and security review

Do not use real patient information in this starter or its demo data. Video consultation, prescriptions, diagnosis, billing and messaging are UI/API placeholders until clinically validated and secured.
