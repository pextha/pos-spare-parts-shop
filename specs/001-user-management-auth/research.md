# Research: User Management and Authentication

## 1. Namecheap cPanel & Phusion Passenger Compatibility

**Task**: Confirm Node.js version support and Phusion Passenger requirements on Namecheap shared hosting.

- **Findings**:
  - Namecheap cPanel usually supports multiple Node.js versions via "Setup Node.js App" (LVE Manager).
  - Phusion Passenger requires a specific entry point (usually `app.js` or `index.js`).
  - Environment variables must be set in the cPanel interface or via `.env` if using `dotenv`.
- **Decision**: Use Node.js 20.x if available, otherwise fallback to 18.x. Entry point will be `backend/src/app.js`.

## 2. Testing Framework

**Task**: Choose a testing framework for Node.js (Express) that aligns with project goals.

- **Findings**:
  - **Jest**: Industry standard, built-in assertion and mocking, fast.
  - **Mocha/Chai**: Flexible, but requires more setup.
- **Decision**: Use **Jest** with `supertest` for API integration tests. It provides the best balance of features and ease of use.

## 3. MySQL to SQLite Mirroring Strategy

**Task**: Determine the best pattern for real-time or near real-time mirroring of the `Users` table to SQLite.

- **Findings**:
  - **Pattern A: Dual Writes**: Service layer writes to both DBs. Risks inconsistency if one fails.
  - **Pattern B: Transactional Hook**: MySQL write is wrapped in a transaction, and a post-commit hook triggers SQLite update.
  - **Pattern C: Background Sync**: A worker or cron job syncs changes periodically.
- **Decision**: **Pattern A (Dual Writes)** wrapped in a custom Service method. Since the constitution mandates transactional integrity, we will use a "best effort" approach where a failure in SQLite logging doesn't block the primary MySQL transaction, but the SQLite mirror is updated immediately after a successful MySQL commit. *Correction*: Constitution Principle II says "Synchronization... MUST be reliable". We will use a `SyncService` that handles the dual-write logic.

## 4. Swagger/OpenAPI 3.0 Integration

**Task**: Identify the most efficient way to document Express APIs.

- **Findings**:
  - `swagger-jsdoc`: Allows writing OpenAPI specs in JSDoc comments.
  - `swagger-ui-express`: Serves the Swagger UI from the Express app.
- **Decision**: Use `swagger-jsdoc` and `swagger-ui-express`. It keeps documentation close to the code.

## 5. Password Hashing

**Task**: Verify `bcrypt` vs `argon2` for shared hosting.

- **Findings**:
  - `argon2` is more secure but requires native compilation which might be tricky on some shared hosting.
  - `bcrypt` is widely compatible and sufficient for most POS systems.
- **Decision**: Use `bcryptjs` (pure JS implementation) to avoid native compilation issues on Namecheap cPanel, ensuring maximum compatibility.
