<!--
Sync Impact Report:
- Version change: 1.3.0 → 1.4.0
- List of modified principles:
  - Updated VIII. Containerized Development: Clarified Docker is for Local Development only.
  - Added IX. Shared Hosting Deployment (Namecheap cPanel): Optimization for Phusion Passenger and shared resource constraints.
- Added sections: None
- Removed sections: None
- Templates requiring updates: ✅ updated
- Follow-up TODOs: Ensure Node.js version in `package.json` matches Namecheap's supported versions.
-->

# Spare-Parts POS System Constitution

## Core Principles

### I. Transactional Integrity
All operations involving sales or stock movement MUST be wrapped in atomic database transactions. Partial updates to inventory or finance records are unacceptable. The application layer (Node.js) is responsible for ensuring that a sale, its items, and the stock decrement occur as a single unit of work.

### II. Dual-Database Synchronization
The system MUST maintain a local SQLite mirror for core tables (Users, Products, Sales, Sale Items) to ensure offline availability and disaster recovery. Synchronization from the primary MySQL database to the local SQLite backup MUST be reliable, verifiable, and automated.

### III. Role-Based Security
Access control MUST be strictly enforced at both the API and UI levels. User roles (Admin, Cashier, Storekeeper) dictate permissions; no unauthorized access to sensitive financial data or inventory management is permitted. Cashiers should only access POS functions, while Storekeepers manage stock, and Admins oversee the entire system.

### IV. Accurate Fiscal Precision
All monetary values MUST use `DECIMAL(12,2)` in MySQL and `REAL` in SQLite to prevent rounding errors. Currency is fixed to LKR. Calculations for totals, change, and costs MUST handle rounding according to standard accounting practices and store snapshots of prices at the time of sale.

### V. Modular Architecture
The codebase MUST follow a modular and clean architecture. The React frontend MUST use reusable components, and the Node.js backend MUST separate concerns between route handling, business logic (services), and data access (models). This ensures maintainability and ease of testing.

### VI. Standardized API Documentation
All backend endpoints MUST be documented using Swagger (OpenAPI 3.0). The documentation MUST be the "source of truth" for frontend-backend integration, ensuring that all request parameters, schemas, and response types are explicitly defined and easily accessible to the team.

### VII. Uniform Response Structure
The API MUST employ a consistent JSON response envelope for both success and error states. This envelope MUST include at least a `success` boolean, a `data` object (for success), and an `error` object (for failures, including a machine-readable code and a human-readable message). This ensures predictable handling in the React frontend.

### VIII. Containerized Development (Local)
For local development, the application ecosystem MUST be containerized using Docker to ensure environment consistency among team members. However, as the production target is shared hosting, Docker will NOT be used in the production environment.

### IX. Shared Hosting Deployment (Namecheap cPanel)
The application MUST be optimized for deployment on Namecheap cPanel shared hosting. This includes:
- **Node.js**: Compatibility with Phusion Passenger (used by cPanel's Node.js selector).
- **Static Assets**: The React frontend MUST be built into a `dist/` or `public_html` compatible folder structure.
- **Resources**: Efficient code execution to stay within shared hosting LVE limits (CPU, RAM, Entry Processes).
- **Environment Variables**: Use of `.env` files compatible with cPanel's environment setup.

## Technology Stack & Standards

- **Frontend**: React.js (Vite) with a modular component-based design and Vanilla CSS.
- **Backend**: Node.js/Express.js (optimized for cPanel Node.js Selector).
- **Local Dev**: Docker & Docker Compose.
- **Production Hosting**: Namecheap cPanel Shared Hosting.
- **API Documentation**: Swagger/OpenAPI 3.0.
- **Primary Database**: MySQL (cPanel managed).
- **Local Mirror**: SQLite (file-based backup).
- **Currency**: LKR (Sri Lankan Rupee).
- **Code Style**: ESLint/Prettier for consistent formatting.

## Development Workflow & Quality Gates

- **Feature Branching**: Every new feature or bug fix MUST start within a new Git branch. When executing `/speckit.specify`, the system will automatically prompt or require the creation of a dedicated feature branch. No direct commits to `main` are permitted for feature work.
- **Testing Strategy**: Critical business logic, especially sales and stock transactions, MUST have unit and integration tests. A minimum of 80% coverage is expected for the service layer.
- **Schema Management**: All database changes MUST be reflected in `database_schema.md` and implemented via migration scripts.
- **Review Process**: Code changes must be reviewed for compliance with transactional integrity and security principles.
- **Git Workflow**: Adherence to the Speckit feature-branch workflow is mandatory.

## Governance

This constitution serves as the foundational governance document for the Spare-Parts POS System. It supersedes individual developer preferences. Amendments to these principles require a version bump, a documented rationale, and a Sync Impact Report. Regular audits should be conducted to ensure the integrity of the MySQL-SQLite synchronization logic.

**Version**: 1.4.0 | **Ratified**: 2026-04-24 | **Last Amended**: 2026-04-24
