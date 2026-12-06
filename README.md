# Task Manager

A responsive full-stack task manager built with React, Express, and SQLite. Create and manage tasks, search and filter the list, and track status, priority, and due dates.

**Repository:** [github.com/yashdusing420/task-manager](https://github.com/yashdusing420/task-manager)

## Features

- Create, view, edit, and delete tasks, with a confirmation before deletion
- Track task status (`Pending`, `In Progress`, or `Completed`), priority (`Low`, `Medium`, or `High`), and due date
- Search task titles without case sensitivity; combine search with status and priority filters
- Sort by title, due date, priority, or creation date in ascending or descending order
- Paginate task results
- View task summary counts and loading, empty, success, and error states
- Use a responsive interface on desktop and mobile
- Keep list search, filters, sorting, and page selection in the URL
- Validate task data in the form and again in the API

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React 19, JavaScript, Vite 8, HTML, CSS |
| Backend | Node.js, Express 5 |
| Database | SQLite using Node.js's built-in `node:sqlite` module |
| Tests | Node.js built-in `node:test` runner |
| Containers | Docker and Docker Compose |

During development, Vite runs on port `5173` and proxies `/api` requests to the backend on port `3000`. When a frontend production build exists, Express serves both the API and frontend.

## Project structure

```text
task-manager/
├── backend/
│   ├── data/                 Default location for the SQLite database
│   ├── database/
│   │   ├── migrations/       SQL schema migrations
│   │   └── seed.js           Sample task data
│   ├── src/
│   │   ├── config/           Database setup
│   │   ├── controllers/      HTTP request handlers
│   │   ├── middleware/       Error handling
│   │   ├── routes/           API routes
│   │   ├── services/         Task and database operations
│   │   └── validators/       Request validation
│   ├── tests/                API and database tests
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   └── package.json
├── screenshots/
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Node.js `22.13.0` or newer and npm
- Docker with the Docker Compose plugin, if using the Docker setup

## Installation

Clone the repository:

```sh
git clone https://github.com/yashdusing420/task-manager.git
cd task-manager
```

Install dependencies in each application directory:

```sh
cd backend
npm ci
```

In another terminal opened at the project root:

```sh
cd frontend
npm ci
```

## Environment setup

The backend works with its defaults and does not require a `.env` file. To customize them, copy `backend/.env.example` to `backend/.env` and edit the values. The backend npm scripts load that file when it exists.

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Backend HTTP port |
| `DB_PATH` | `data/tasks.db` | SQLite database file path. Relative paths are resolved from `backend/`. |
| `APP_PORT` | `3000` | Host port published by Docker Compose; this variable is used by Compose, not by the backend. |

For example, in PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
```

The frontend development server proxies API requests to `http://localhost:3000`; if you change the backend port, update the proxy in `frontend/vite.config.js` as well.

## Running the frontend and backend

Start the backend in one terminal:

```sh
cd backend
npm run dev
```

Start the frontend in a second terminal:

```sh
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Available npm scripts

| Directory | Command | Description |
|---|---|---|
| `backend` | `npm start` | Start the backend |
| `backend` | `npm run dev` | Start the backend with Node.js watch mode |
| `backend` | `npm run seed` | Add sample tasks to the configured database |
| `backend` | `npm test` | Run the backend test suite |
| `frontend` | `npm run dev` | Start the Vite development server |
| `frontend` | `npm run build` | Build the frontend into `frontend/dist/` |
| `frontend` | `npm run preview` | Preview the production frontend build |

To run the production build without Docker, build the frontend and then start the backend:

```sh
cd frontend
npm run build
cd ../backend
npm start
```

When `frontend/dist/` exists, open [http://localhost:3000](http://localhost:3000) to use the frontend served by Express.

## API documentation

All API responses are JSON. Task objects have these fields: `id`, `title`, `description`, `status`, `priority`, `dueDate`, `createdAt`, and `updatedAt`.

| Method | Endpoint | Purpose | Success status |
|---|---|---|---|
| `GET` | `/api/health` | Health check | `200` |
| `GET` | `/api/tasks` | List tasks | `200` |
| `POST` | `/api/tasks` | Create a task | `201` |
| `GET` | `/api/tasks/:id` | Get a task | `200` |
| `PUT` | `/api/tasks/:id` | Replace a task | `200` |
| `DELETE` | `/api/tasks/:id` | Delete a task | `200` |

### List tasks

`GET /api/tasks` accepts these query parameters:

| Parameter | Accepted values | Default |
|---|---|---|
| `search` | Title substring, up to 100 characters | Empty |
| `status` | `Pending`, `In Progress`, `Completed` | All statuses |
| `priority` | `Low`, `Medium`, `High` | All priorities |
| `sortBy` | `title`, `dueDate`, `priority`, `createdAt` | `createdAt` |
| `order` | `asc`, `desc` | `desc` |
| `page` | Whole number from 1 to 1,000,000 | `1` |
| `limit` | Whole number from 1 to 100 | `10` |

Search is case-insensitive and applies to titles. Search, status, and priority filters can be combined. Each query parameter may be supplied only once.

Example:

```text
GET /api/tasks?search=assignment&status=Pending&sortBy=dueDate&order=asc&page=1&limit=10
```

The response contains a `data` array, a `pagination` object (`page`, `limit`, `totalItems`, and `totalPages`), and a `summary` object (`total`, `pending`, `inProgress`, and `completed`). The summary counts all tasks, not just tasks matching the current filters.

### Create and edit tasks

Send `POST /api/tasks` and `PUT /api/tasks/:id` requests with a JSON object. A `PUT` replaces the task, so it requires all task fields.

```json
{
  "title": "Submit assignment",
  "description": "Upload the completed PDF",
  "status": "Pending",
  "priority": "High",
  "dueDate": "2027-01-15"
}
```

| Field | Validation |
|---|---|
| `title` | Required text; trimmed length must be 1–100 characters |
| `description` | **Required text for both create and edit.** Missing, `null`, empty, whitespace-only, and non-text values are rejected. After trimming, it must be 1–1,000 characters. |
| `status` | One of `Pending`, `In Progress`, or `Completed`. Optional on create (defaults to `Pending`); required on edit. |
| `priority` | One of `Low`, `Medium`, or `High`. Optional on create (defaults to `Medium`); required on edit. |
| `dueDate` | Required real calendar date in `YYYY-MM-DD` format. |

Text fields are trimmed before saving. Validation errors return `400` with a `success: false` response and details identifying invalid fields.

### Errors

- `400` — Invalid input, malformed task ID, malformed JSON, or invalid list query
- `404` — Task or API endpoint not found
- `413` — Request body exceeds the 100 KB limit
- `500` — Unexpected server error

Error responses have this shape:

```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "details": {
      "description": "description is required"
    }
  }
}
```

## Database setup

The backend uses SQLite and creates the parent directory for the configured database path if needed. Whenever the backend or seed script opens the database, SQL files in `backend/database/migrations/` are applied in filename order.

The `tasks` table contains:

| Column | Description |
|---|---|
| `id` | Auto-incrementing integer primary key |
| `title` | Required trimmed text, 1–100 characters |
| `description` | Required trimmed text, 1–1,000 characters |
| `status` | `Pending`, `In Progress`, or `Completed`; defaults to `Pending` |
| `priority` | `Low`, `Medium`, or `High`; defaults to `Medium` |
| `due_date` | Required real date in `YYYY-MM-DD` format |
| `created_at`, `updated_at` | Required timestamps |

To add the sample tasks, run this from `backend/`:

```sh
npm run seed
```

Seeding adds missing sample tasks by title and does not add duplicates when run again. It uses the same `DB_PATH` as the backend.

## Testing

Run the backend tests from `backend/`:

```sh
npm test
```

The tests use an in-memory SQLite database and temporary files for migration and persistence checks; they do not use the configured application database. They cover API validation and task operations, search and filters, sorting, pagination, migrations, constraints, seeding, and persistence.

## Docker setup

From the project root, build and start the application:

```sh
docker compose up --build -d
```

Open [http://localhost:3000](http://localhost:3000). Docker Compose publishes the container's port `3000` on host port `3000` by default and stores the database in the named `tasks-data` volume.

Optional commands:

```sh
docker compose exec app node database/seed.js
docker compose logs -f app
docker compose down
```

To use a different host port, set `APP_PORT` before starting Compose. In PowerShell:

```powershell
$env:APP_PORT = "8080"
docker compose up --build -d
```

To stop the app and remove its persistent database volume as well:

```sh
docker compose down -v
```

**Warning:** `docker compose down -v` deletes the `tasks-data` volume and its database contents.

## Screenshots

### Dashboard

![Task Manager desktop dashboard](screenshots/dashboard-desktop.png)

### Task form and required-description validation

![Create task form](screenshots/task-form-create.png)

![Required description validation](screenshots/description-validation.png)

### Mobile dashboard

![Task Manager mobile dashboard](screenshots/dashboard-mobile.png)

All screenshots in the repository:

- Dashboard: [dashboard-desktop.png](screenshots/dashboard-desktop.png), [dashboard-desktop-live.png](screenshots/dashboard-desktop-live.png), [dashboard-fresh.png](screenshots/dashboard-fresh.png), [dashboard-mobile.png](screenshots/dashboard-mobile.png), [empty-state.png](screenshots/empty-state.png)
- Task details and forms: [task-details.png](screenshots/task-details.png), [task-form-create.png](screenshots/task-form-create.png), [task-form-edit.png](screenshots/task-form-edit.png), [create-form-live.png](screenshots/create-form-live.png), [task-form-mobile.png](screenshots/task-form-mobile.png), [description-validation.png](screenshots/description-validation.png)
- Search and filters: [title-search.png](screenshots/title-search.png), [status-filter.png](screenshots/status-filter.png), [priority-filter.png](screenshots/priority-filter.png), [combined-filters.png](screenshots/combined-filters.png)
- Confirmations and feedback: [delete-confirmation.png](screenshots/delete-confirmation.png), [delete-confirmation-live.png](screenshots/delete-confirmation-live.png), [success-create.png](screenshots/success-create.png), [success-update.png](screenshots/success-update.png), [success-delete.png](screenshots/success-delete.png)
