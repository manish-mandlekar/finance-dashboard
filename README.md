# Finance Dashboard API

This is a backend REST API developed for a finance dashboard system, built to manage users, roles, financial records, and summary-level data.

## Features & Requirements Met

1. **User and Role Management**: 
   - Supports creating users, assigning roles (`Viewer`, `Analyst`, `Admin`), and managing active/inactive states.
   - Authentication using JWT.
   - Initial Seed Data: On the first run, the system automatically created three default users for testing (admin, analyst, viewer).

2. **Financial Records Management**:
   - Create, View, Update, and Delete financial entries (amount, type: `income`/`expense`, category, date, notes).
   - Get requests allow filtering by `type`, `category`, `startDate`, and `endDate`.

3. **Dashboard Summary APIs**:
   - Summary endpoint returns aggregated metrics (Total Income, Total Expenses, Net Balance, Category-wise totals) dynamically calculated from records, supporting date filtering. It also provides the 5 most recent activities.

4. **Access Control**:
   - Role-based access control configured via Middlewares:
     - `Viewer`: Can read dashboard summary, but cannot access full record lists or manage anything.
     - `Analyst`: Can view records and read dashboard summary, cannot create/update/delete.
     - `Admin`: Full access, including User Management.

5. **Validation & Error Handling**:
   - `Zod` validation middleware ensures correct input formats and schemas.
   - Helpful and clear error responses structure.
   - Centralized express error handling middleware to gracefully handle validation errors or unique database constraints.

6. **Data Persistence**:
   - `sqlite3` is used as a simple and highly effective means of creating a relational database structure locally without complicated infra requirements. Promisified wrappers are written inside `src/config/database.ts` to execute asynchronous operations elegantly.

## Project Structure

- `src/server.ts`: Entry point to initialize Database and open the Express port.
- `src/app.ts`: Setup Express middlewares and routing.
- `src/middlewares/*`: Express Middlewares for Authentication, Validation, and Global Error handling.
- `src/routes/*`: Endpoint definitions matching to controllers.
- `src/controllers/*`: Request / Response handling logic separated from configuration. 
- `src/schemas/*`: Zod object declarations for validation.
- `src/config/database.ts`: Promise based SQLite simple execution wrapper & database schema initializer.

## Getting Started

### Prerequisites

- Node.js (v18+)

### Installation

1. Install module dependencies:

```bash
npm install
```

### Running the App

To run the app in development mode (with `tsx watch` for hot reloading):

```bash
npm run dev
```

The server runs on `http://localhost:3000`. 
A persistent SQLite database `database.sqlite` is automatically generated at the root of the project upon startup.

### Default Users
Upon first initialization, three default users are seeded:
| Username | Password   | Role    |
|----------|------------|---------|
| admin    | admin123   | Admin   |
| analyst  | analyst123 | Analyst |
| viewer   | viewer123  | Viewer  |

### API Navigation

A quick snapshot of routes:
- `POST /api/auth/login` (Returns JWT)
- `GET /api/dashboard/summary` (Requires JWT token)
- `GET /api/records` (Analyst/Admin)
- `POST /api/records` (Admin only)
- `GET /api/users` (Admin only)
