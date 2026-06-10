# Quickstart: User Management and Authentication

## Prerequisites
- Node.js 20.x
- MySQL Database
- Environment variables configured in `.env`

## Local Setup

1. **Environment Configuration**:
   Create a `.env` file in the `backend/` directory:
   ```env
   PORT=5000
   MYSQL_HOST=localhost
   MYSQL_USER=root
   MYSQL_PASS=password
   MYSQL_DB=pos_spare_parts
   SQLITE_PATH=./data/backup.sqlite
   JWT_SECRET=your_super_secret_key
   DEFAULT_ADMIN_USER=admin
   DEFAULT_ADMIN_PASS=admin123
   ```

2. **Install Dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Bootstrap Database**:
   The application will automatically create the `users` table and the default admin user on the first run.

4. **Run Application**:
   ```bash
   npm start
   ```

## Development Commands

- `npm test`: Run Jest tests
- `npm run lint`: Check code style
- `npm run dev`: Start with nodemon for local development

## Verification Steps

1. Start the server.
2. Check logs for "Default admin created" or "Admin already exists".
3. Use a tool like Postman or `curl` to login:
   ```bash
   curl -X POST http://localhost:5000/api/v1/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username": "admin", "password": "admin123"}'
   ```
4. Confirm receiving a JWT.
