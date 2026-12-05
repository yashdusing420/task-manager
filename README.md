# Task Manager

A full-stack web application for managing daily tasks, built with React, Express and SQLite.

## Features

- Create, view, edit and delete tasks, with a confirmation dialog before deleting
- Statuses (Pending, In Progress, Completed) and priorities (Low, Medium, High)
- Case-insensitive title search, combined with status and priority filters
- Sorting by title, due date, priority or creation date, ascending or descending
- Server-side pagination (10 tasks per page)
- Summary cards, loading, empty, success and error states
- Validation in both the form and the API
- Responsive layout for desktop and mobile
- Search, filters, sorting and page are kept in the URL

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, HTML5, CSS3 |
| Backend | Node.js, Express |
| Database | SQLite through Node's built-in `node:sqlite` module |
| Tests | Node's built-in `node:test` runner |
| Tools | npm, Git, Docker, VS Code, Postman |

## Architecture

```text
React:    pages -> components / hooks -> services/taskApi.js
                              | JSON over HTTP (/api/tasks)
Express:  routes -> validators -> controller -> service -> SQLite
                              errors -> middleware/errorHandler.js
```

In development, Vite (port 5173) forwards `/api` requests to Express (port 3000). In production, Express serves both the API and the built frontend.

## Folder structure

```text
task-manager/
├── backend/
│   ├── src/            config, controllers, services, routes, validators, middleware
│   ├── database/       migrations/ and seed.js
│   ├── tests/          API and database tests
│   └── .env.example
├── frontend/
│   ├── public/
│   └── src/            components, pages, services, hooks, utils, styles
├── screenshots/
├── Dockerfile
└── docker-compose.yml
```

## Prerequisites

- Node.js 24 LTS recommended (22.13 or newer is required)
- npm
- Docker with Docker Compose (only for the Docker setup)

## Installation

Run from the project root:

```bash
cd backend && npm install
cd ../frontend && npm install
```

Commit the generated `package-lock.json` files so that later installs use the same versions.

## Environment setup

The defaults work without any configuration. To change them:

```bash
cd backend
cp .env.example .env     # Windows PowerShell: Copy-Item .env.example .env
```

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | API port. If you change it, also update the proxy in `frontend/vite.config.js`. |
| `DB_PATH` | `data/tasks.db` | Database file, relative to `backend/` |
| `APP_PORT` | `3000` | Docker only: port on your computer |

## Database setup

The schema in `backend/database/migrations/` is applied automatically when the server starts. To add sample tasks:

```bash
cd backend
npm run seed
```

Running the seed again does not duplicate samples. It only adds sample titles that are missing.

## Running the app

Terminal 1:

```bash
cd backend
npm run dev        # or: npm start
```

Terminal 2:

```bash
cd frontend
npm run dev
```

Open http://localhost:5173.

### Production build without Docker

```bash
cd frontend && npm run build
cd ../backend && npm start
```

Open http://localhost:3000.

## API documentation

| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| GET | `/api/tasks` | List tasks | 200 |
| GET | `/api/tasks/:id` | Get one task | 200 |
| POST | `/api/tasks` | Create a task | 201 |
| PUT | `/api/tasks/:id` | Replace a task | 200 |
| DELETE | `/api/tasks/:id` | Delete a task | 200 |
| GET | `/api/health` | Health check | 200 |

### List query parameters

| Parameter | Values | Default |
|---|---|---|
| `search` | Part of a title (max 100 characters) | none |
| `status` | `Pending`, `In Progress`, `Completed` | all |
| `priority` | `Low`, `Medium`, `High` | all |
| `sortBy` | `title`, `dueDate`, `priority`, `createdAt` | `createdAt` |
| `order` | `asc`, `desc` | `desc` |
| `page` | 1 or higher | 1 |
| `limit` | 1 to 100 | 10 |

Example: `GET /api/tasks?search=assignment&status=Pending&sortBy=dueDate&order=asc&page=1&limit=10`

### Request body (POST and PUT)

```json
{
  "title": "Submit assignment",
  "description": "Upload the PDF",
  "status": "Pending",
  "priority": "High",
  "dueDate": "2027-01-15"
}
```

| Field | Rule |
|---|---|
| `title` | Required, 1 to 100 characters |
| `description` | Optional, up to 1000 characters |
| `status` | Required on PUT; POST default is `Pending` |
| `priority` | Required on PUT; POST default is `Medium` |
| `dueDate` | Required, a real date as `YYYY-MM-DD` (past dates are allowed) |

### Responses

```json
{ "success": true, "data": [], "pagination": { "page": 1, "limit": 10, "totalItems": 0, "totalPages": 1 },
  "summary": { "total": 0, "pending": 0, "inProgress": 0, "completed": 0 } }
```

```json
{ "success": false, "error": { "message": "Validation failed", "details": { "title": "title is required" } } }
```

Errors use `400` (invalid input or ID), `404` (missing task or endpoint), `413` (body too large) and `500` (server error). `summary` always counts all tasks, regardless of filters.

In Postman, send POST and PUT bodies as **raw → JSON**.

## Testing

```bash
cd backend
npm test
```

The tests use an in-memory database (plus a temporary file for the persistence test), so your data is not touched. They cover CRUD, invalid input, missing IDs, search, filters, sorting, pagination, seeding, database constraints and persistence.

## Docker

```bash
docker compose up -d --build                      # build and start
docker compose exec app node database/seed.js     # add sample tasks (optional)
docker compose logs -f app                        # view logs
docker compose down                               # stop, keeping data
docker compose down -v                            # stop and DELETE all data
```

Open http://localhost:3000. The database is stored in the `tasks-data` volume. To use another port, set `APP_PORT`, for example `APP_PORT=8080 docker compose up -d`.

## Screenshots

### Desktop dashboard
![Desktop dashboard](screenshots/dashboard-desktop.png)

### Delete confirmation
![Delete confirmation](screenshots/delete-confirmation.png)

### Mobile
<img src="screenshots/dashboard-mobile.png" alt="Mobile dashboard" width="300"> <img src="screenshots/task-form-mobile.png" alt="Mobile task form" width="300">

## Troubleshooting

| Problem | Solution |
|---|---|
| `ExperimentalWarning: SQLite...` | Expected on some Node versions; `node:sqlite` is not yet marked fully stable there. |
| `No such built-in module: node:sqlite` | Upgrade Node.js to 24 LTS. |
| "Cannot reach the server" or proxy errors | Start the backend on port 3000. |
| `EADDRINUSE` | Another program uses the port. Stop it or change `PORT`. |
| `Cannot find package 'express'` | Run `npm install` inside `backend/`. |
| Docker cannot connect to the daemon | Start Docker Desktop or the Docker service. |

## Publishing to GitHub

Create an empty repository on GitHub, then:

```bash
git remote add origin https://github.com/<your-username>/task-manager.git
git push -u origin main
```
