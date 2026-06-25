# Enterprise API Template

A production-ready REST API architecture template demonstrating clean architecture patterns, authentication, database integration, testing, and CI/CD pipelines.

## Overview

This project provides a comprehensive starting point for building enterprise-grade REST APIs with:

- **Clean Architecture** — Separation of concerns across controllers, services, and repositories
- **Authentication & Authorization** — JWT-based authentication with role-based access control (RBAC)
- **API Documentation** — OpenAPI/Swagger specification with interactive documentation
- **Database Integration** — PostgreSQL with Prisma ORM, migrations, and seed data
- **Validation** — Request payload validation with Zod schemas
- **Error Handling** — Centralized error handling with structured responses
- **Logging** — Structured logging with correlation IDs
- **Testing** — Unit, integration, and E2E testing setup
- **Containerization** — Docker and Docker Compose for local development
- **CI/CD** — GitHub Actions pipeline with linting, testing, security scanning, and deployment

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Routes    │────▶│ Controllers │────▶│  Services   │
│ (routing)   │     │ (handlers)  │     │ (business)  │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                                │
                                        ┌───────▼───────┐
                                        │ Repositories  │
                                        │  (data access)│
                                        └───────┬───────┘
                                                │
                                        ┌───────▼───────┐
                                        │   Database    │
                                        │  (PostgreSQL) │
                                        └───────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js 22, TypeScript 6 |
| Framework | Express 5 |
| Database | PostgreSQL 16, Prisma ORM |
| Auth | JWT (jsonwebtoken), bcrypt |
| Validation | Zod |
| Logging | Pino |
| Testing | Vitest, Supertest |
| Container | Docker, Docker Compose |
| CI/CD | GitHub Actions |

## Quick Start

```bash
# Clone and install
git clone <repo-url>
cd enterprise-api-template
npm install

# Set up environment
cp .env.example .env

# Start database and run migrations
docker compose up -d postgres
npx prisma migrate dev
npx prisma db seed

# Start development server
npm run dev
```

## Project Structure

```
src/
├── index.ts                 # Entry point
├── app.ts                   # Express application setup
├── config/                  # Configuration (env vars)
├── types/                   # TypeScript type definitions
├── middleware/
│   ├── auth.ts             # JWT authentication middleware
│   ├── errorHandler.ts     # Global error handler
│   ├── logger.ts           # Request logging middleware
│   └── validate.ts         # Request validation middleware
├── routes/
│   ├── index.ts            # Route aggregator
│   ├── auth.routes.ts      # Authentication routes
│   └── users.routes.ts     # User management routes
├── controllers/
│   ├── auth.controller.ts  # Auth request handlers
│   └── users.controller.ts # User request handlers
├── services/
│   ├── auth.service.ts     # Authentication business logic
│   └── users.service.ts    # User management business logic
├── repositories/
│   └── users.repository.ts # User data access layer
└── validators/
    └── auth.validator.ts   # Request validation schemas
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login and get JWT | No |
| POST | `/api/auth/refresh` | Refresh access token | Yes |
| POST | `/api/auth/logout` | Invalidate token | Yes |

### Users

| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/api/users` | List all users | Admin |
| GET | `/api/users/:id` | Get user by ID | Authenticated |
| PATCH | `/api/users/:id` | Update user | Authenticated |
| DELETE | `/api/users/:id` | Delete user | Admin |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Service health check |

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | — |
| `JWT_SECRET` | JWT signing secret | — |
| `JWT_EXPIRES_IN` | Token expiration | `15m` |
| `REFRESH_TOKEN_EXPIRES_IN` | Refresh token expiration | `7d` |
| `CORS_ORIGIN` | Allowed CORS origin | `*` |
| `LOG_LEVEL` | Logging level | `info` |

## Testing

```bash
# Run unit tests
npm test

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

## Deployment

```bash
# Build for production
npm run build

# Run with Docker
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## Database

```bash
# Run migrations
npx prisma migrate dev

# Create migration
npx prisma migrate dev --name <migration_name>

# Seed data
npx prisma db seed

# Open Prisma Studio
npx prisma studio
```
