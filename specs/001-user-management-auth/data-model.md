# Data Model: User Management and Authentication

## Entities

### User

Represents a staff member with access to the POS system.

| Field | Type | MySQL Type | SQLite Type | Description |
|-------|------|------------|-------------|-------------|
| id | UUID/Int | INT AUTO_INCREMENT | INTEGER PRIMARY KEY | Primary Key |
| name | String | VARCHAR(100) | TEXT | Full name of the user |
| username | String | VARCHAR(50) | TEXT | Unique username for login |
| password | String | VARCHAR(255) | TEXT | Hashed password |
| role | Enum | ENUM('admin', 'cashier', 'storekeeper') | TEXT | Access level |
| is_active | Boolean | TINYINT(1) DEFAULT 1 | INTEGER DEFAULT 1 | Soft delete flag (1 = Active, 0 = Deleted) |
| last_login | DateTime | DATETIME | TEXT | Last successful login timestamp |
| created_at | DateTime | TIMESTAMP DEFAULT CURRENT_TIMESTAMP | TEXT | Creation timestamp |
| updated_at | DateTime | TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | TEXT | Last update timestamp |

## Relationships

- **User** is an independent entity in this scope.
- In future features, **User** will be related to:
  - **Sale**: `User.id` -> `Sale.user_id` (One-to-Many)
  - **InventoryAdjustment**: `User.id` -> `InventoryAdjustment.user_id` (One-to-Many)

## Validation Rules

1. **Username Unique**: The `username` field must be unique across all users (including soft-deleted ones to avoid conflicts).
2. **Password Complexity**: Minimum 8 characters, at least one letter and one number (enforced at service layer).
3. **Role Restriction**: `role` must be one of the predefined values.
4. **Admin Promotion**: Only a user with `role: 'admin'` can set `role: 'admin'` for another user.
5. **Soft Delete**: Users are never physically deleted from the database. The `is_active` flag is set to `0`.

## Synchronization Strategy

- Every `INSERT`, `UPDATE`, or `DELETE` on the MySQL `users` table MUST be replicated to the SQLite `users` table.
- A `SyncService` will wrap these operations to ensure both databases are updated.
- If MySQL fails, the operation rolls back. If SQLite fails, a warning is logged, but the primary transaction is considered successful (Best Effort Mirroring).
