# Backend API Contract: User Management

## Base URL
`/api/v1`

## Authentication

### POST `/auth/login`
Authenticates a user and returns a JWT.

- **Request Body**:
  ```json
  {
    "username": "admin",
    "password": "password123"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "token": "eyJhbG...",
      "user": {
        "id": 1,
        "name": "System Admin",
        "username": "admin",
        "role": "admin"
      }
    }
  }
  ```

---

## User Management (Admin Only)

### GET `/users`
Returns a list of all users.

- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 1,
        "name": "System Admin",
        "username": "admin",
        "role": "admin",
        "is_active": true
      }
    ]
  }
  ```

### POST `/users`
Creates a new user.

- **Request Body**:
  ```json
  {
    "name": "John Doe",
    "username": "johnd",
    "password": "securePass123",
    "role": "cashier"
  }
  ```
- **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "data": { "id": 2, "username": "johnd" }
  }
  ```

### PATCH `/users/:id`
Updates user details or role.

- **Request Body**:
  ```json
  {
    "role": "admin",
    "is_active": false
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "User updated successfully"
  }
  ```

---

## Error Envelope

All error responses follow this structure:

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid credentials provided"
  }
}
```
