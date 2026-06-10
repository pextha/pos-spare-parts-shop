# Tasks: User Management and Authentication

**Feature Name**: User Management and Authentication  
**Plan**: [plan.md](plan.md)  
**Total Tasks**: 22

## Phase 1: Setup

Goal: Initialize the Node.js backend project and establish the core directory structure.

- [x] T001 Initialize Node.js project in `backend/` with `package.json` and basic dependencies (express, mysql2, sqlite3, bcryptjs, jsonwebtoken, dotenv)
- [x] T002 [P] Create directory structure: `backend/src/{models,services,routes,middleware,config,utils}`
- [x] T003 [P] Configure ESLint and Prettier for the backend project in `backend/`
- [x] T004 Setup environment variable handling in `backend/src/config/dotenv.js`

## Phase 2: Foundational

Goal: Establish database connectivity and shared utilities.

- [x] T005 Implement MySQL connection pool in `backend/src/config/db.mysql.js`
- [x] T006 Implement SQLite connection in `backend/src/config/db.sqlite.js`
- [x] T007 [P] Implement uniform response envelope utility in `backend/src/utils/response.js`
- [x] T008 [P] Implement password hashing/verification utility using `bcryptjs` in `backend/src/utils/hash.js`
- [x] T009 [P] Implement Swagger/OpenAPI 3.0 configuration in `backend/src/config/swagger.js`

## Phase 3: User Story 1 - Initial System Setup (Priority: P1)

Goal: Automatically create a default administrator account during the first startup.

- **Independent Test**: Run `npm start` on a clean DB; verify `users` table exists and contains the default admin.
- [x] T010 [US1] Create User model with MySQL schema (Users table) in `backend/src/models/User.js`
- [x] T011 [US1] Implement dual-database synchronization logic in `backend/src/services/SyncService.js`
- [x] T012 [US1] Create bootstrap script to initialize database tables and create default admin in `backend/src/services/BootstrapService.js`
- [x] T013 [US1] Integrate BootstrapService into the main application entry point `backend/src/app.js`

## Phase 4: User Story 2 - Admin User Creation (Priority: P2)

Goal: Authenticate users and allow admins to create new staff accounts.

- **Independent Test**: Login as admin; POST a new cashier; verify the cashier can then login.
- [x] T014 [US2] Implement JWT authentication middleware in `backend/src/middleware/auth.js`
- [x] T015 [US2] Implement Login route and controller in `backend/src/routes/auth.js`
- [x] T016 [P] [US2] Implement RBAC middleware to restrict access to 'admin' role in `backend/src/middleware/rbac.js`
- [x] T017 [US2] Implement User Service with `create` and `findAll` methods in `backend/src/services/UserService.js`
- [x] T018 [US2] Implement User management routes (POST /users, GET /users) in `backend/src/routes/users.js`

## Phase 5: User Story 3 - Role Promotion Restriction (Priority: P3)

Goal: Restrict promotion to 'admin' role to existing admins only.

- **Independent Test**: Attempt to PATCH a user's role to 'admin' using a non-admin token; verify 403 response.
- [x] T019 [US3] Implement User Service `update` method with role promotion validation in `backend/src/services/UserService.js`
- [x] T020 [US3] Implement soft-delete (PATCH `is_active: false`) in `backend/src/routes/users.js`

## Phase 6: Polish & Cross-Cutting Concerns

Goal: Finalize documentation, error handling, and hosting readiness.

- [x] T021 Implement global error handling middleware in `backend/src/middleware/error.js`
- [x] T022 Finalize API documentation using JSDoc in `backend/src/routes/*.js`
- [x] T023 Containerize the application using Docker and Docker Compose

## Dependency Graph

```mermaid
graph TD
    Phase1(Phase 1: Setup) --> Phase2(Phase 2: Foundational)
    Phase2 --> Phase3(Phase 3: US1 - Bootstrap)
    Phase3 --> Phase4(Phase 4: US2 - User Management)
    Phase4 --> Phase5(Phase 5: US3 - Role Promotion)
    Phase5 --> Phase6(Phase 6: Polish)
```

## Parallel Execution Examples

### During Phase 2 (Foundational)
- T007 (Response) and T008 (Hash) can be implemented simultaneously.
- T009 (Swagger) can be implemented alongside T005/T006 (DB config).

### During Phase 4 (User Story 2)
- T016 (RBAC middleware) can be developed independently of T017 (User Service).

## Implementation Strategy
- **MVP**: Complete Phase 1 through Phase 3 to ensure the system can bootstrap and the admin exists.
- **Incremental**: Add authentication (US2) before implementing role-specific restrictions (US3).
- **Hosting**: Maintain `app.js` as the entry point for Phusion Passenger compatibility throughout.
