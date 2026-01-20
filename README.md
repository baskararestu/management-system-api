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

## API Reference

### Authentication

#### Login
`POST /api/v1/auth/login`

**Request:**
```json
{
  "username": "superadmin",
  "password": "SuperAdmin123!"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOi...",
  "refreshToken": "eyJhbGciOi...",
  "user": {
    "id": "uuid-string",
    "username": "superadmin",
    "email": "superadmin@example.com"
  },
  "roles": [
    {
      "id": "role-uuid",
      "name": "Super Admin"
    }
  ],
  "requiresRoleSelection": false
}
```

#### Select Role
`POST /api/v1/auth/select-role` (Requires Auth)

**Request:**
```json
{
  "roleId": "role-uuid"
}
```

#### Get Profile
`GET /api/v1/auth/me` (Requires Auth)

**Response:**
```json
{
  "id": "user-uuid",
  "username": "superadmin",
  "role": {
    "id": "role-uuid",
    "name": "Super Admin"
  }
}
```

### Users

#### Create User
`POST /api/v1/users` (Requires Auth)

**Request:**
```json
{
  "username": "newuser",
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

#### Get Users
`GET /api/v1/users` (Requires Auth)

### Roles

#### Create Role
`POST /api/v1/roles` (Requires Super Admin/Admin)

**Request:**
```json
{
  "name": "Manager",
  "description": "Department Manager"
}
```

#### Assign Role
`POST /api/v1/roles/assign` (Requires Super Admin/Admin)

**Request:**
```json
{
  "userId": "user-uuid",
  "roleId": "role-uuid",
  "isDefault": false
}
```

### Menus

#### Create Menu
`POST /api/v1/menus` (Requires Super Admin/Admin)

**Request:**
```json
{
  "code": "DASHBOARD",
  "title": "Dashboard",
  "path": "/dashboard",
  "icon": "dashboard",
  "orderIndex": 0,
  "parentId": "optional-parent-uuid"
}
```

#### Get My Menus
`GET /api/v1/menus/my-menus` (Requires Auth)

**Response:**
```json
[
  {
    "id": "menu-uuid",
    "title": "Dashboard",
    "children": []
  }
]
```

### Access Control

#### Assign Access
`POST /api/v1/access-control/assign` (Requires Super Admin/Admin)

**Request:**
```json
{
  "roleId": "role-uuid",
  "menuId": "menu-uuid"
}
```

#### Revoke Access
`DELETE /api/v1/access-control/revoke` (Requires Super Admin/Admin)

**Request:**
```json
{
  "roleId": "role-uuid",
  "menuId": "menu-uuid"
}
```

