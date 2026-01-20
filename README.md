# Management System API

**Login & Access Management Module** — A NestJS-based backend system for authentication and access management.

## Features

- ✅ JWT Authentication with access/refresh tokens
- ✅ Multi-role support per user with role selection
- ✅ Dynamic menu generation based on roles
- ✅ Hierarchical menus (unlimited levels)
- ✅ Role-to-menu access control
- ✅ Swagger API documentation

## Architecture

High-level system topology using Clean Architecture principles.

![Architecture Diagram](./assets/architecture.png)

## Database Design

Entity Relationship Diagram (ERD) showcasing the self-referencing menu structure.

![ERD Diagram](./assets/erd.png)

## System Flows

### User Request Flow
How the system handles a user request from start to finish.

![API Flow Diagram](./assets/flow-api.png)

## Tech Stack

| Component | Technology |
|-----------|------------|
| Framework | NestJS |
| Database | PostgreSQL |
| ORM | TypeORM |
| Auth | JWT + Passport |
| Validation | class-validator |
| Docs | Swagger (OpenAPI 3.0) |

## Quick Start

### 1. Prerequisites

- Node.js 18+
- PostgreSQL 14+

### 2. Setup

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your database credentials
```

### 3. Create Database

```sql
CREATE DATABASE management_system_db;
```

### 4. Run Application

```bash
# Development mode (auto-creates tables via synchronize)
npm run start:dev

# Seed sample data (roles, users, menus)
npm run seed
```

### 5. Access

- **API**: http://localhost:3000/api/v1
- **Swagger**: http://localhost:3000/api/docs

## Test Credentials

| Username | Password | Roles |
|----------|----------|-------|
| superadmin | SuperAdmin123! | Super Admin |
| admin | Admin123! | Admin |
| multiuser | MultiUser123! | Admin, Manager |
| staff | Staff123! | Staff |

## Project Structure

```
src/
├── config/           # Configuration (app, database, jwt)
├── common/           # Shared (guards, decorators, filters)
├── database/         # Seeds and data-source
└── modules/
    ├── auth/         # Authentication (login, role selection)
    ├── users/        # User management
    ├── roles/        # Role management
    ├── menus/        # Hierarchical menus
    └── access-control/ # Role-menu permissions
```

## API Endpoints

### Auth
- `POST /api/v1/auth/login` — Login
- `POST /api/v1/auth/select-role` — Select role (multi-role users)
- `GET /api/v1/auth/me` — Get current profile

### Menus
- `GET /api/v1/menus/my-menus` — Get menus for current role
- `GET /api/v1/menus/tree` — Get full menu tree (admin)
- `POST /api/v1/menus` — Create menu

### Roles
- `GET /api/v1/roles` — List roles
- `POST /api/v1/roles` — Create role
- `POST /api/v1/roles/assign` — Assign role to user

### Access Control
- `POST /api/v1/access-control/assign` — Assign menu to role
- `DELETE /api/v1/access-control/revoke` — Revoke access

