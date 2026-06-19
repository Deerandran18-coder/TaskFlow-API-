# TaskFlow API

RESTful backend service for task management — built with Node.js, Express, and MongoDB.

## Project Structure

```
taskflow-api/
├── src/
│   ├── server.js              # Entry point – starts the server
│   ├── app.js                 # Express app – middleware & routes
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── models/
│   │   └── Task.js            # Mongoose schema & model
│   ├── controllers/
│   │   └── taskController.js  # All CRUD logic
│   ├── routes/
│   │   └── taskRoutes.js      # Route definitions
│   └── middleware/
│       ├── errorMiddleware.js # 404 + global error handler
│       └── logger.js          # Request logger
├── .env.example
├── .gitignore
└── package.json
```

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env
# Edit .env: set MONGO_URI to your MongoDB connection string

# 3. Start development server (with auto-reload)
npm run dev

# 4. Start production server
npm start
```

## Environment Variables

| Variable    | Default                                  | Description              |
|-------------|------------------------------------------|--------------------------|
| `PORT`      | `5000`                                   | Port the server listens on |
| `MONGO_URI` | `mongodb://localhost:27017/taskflow`     | MongoDB connection string |
| `NODE_ENV`  | `development`                            | Environment mode          |

## API Endpoints

Base URL: `http://localhost:5000`

### Health Check

| Method | Endpoint | Description      |
|--------|----------|------------------|
| GET    | `/`      | API status check |

### Tasks

| Method | Endpoint                  | Description           |
|--------|---------------------------|-----------------------|
| GET    | `/api/tasks`              | Get all tasks         |
| POST   | `/api/tasks`              | Create a new task     |
| GET    | `/api/tasks/:id`          | Get a single task     |
| PUT    | `/api/tasks/:id`          | Update a task (full)  |
| PATCH  | `/api/tasks/:id/status`   | Update status only    |
| DELETE | `/api/tasks/:id`          | Delete a task         |
| DELETE | `/api/tasks`              | Delete all tasks      |

### Query Parameters (GET /api/tasks)

| Param    | Values                          | Description          |
|----------|---------------------------------|----------------------|
| `status` | `pending`, `in-progress`, `completed` | Filter by status |
| `priority` | `low`, `medium`, `high`       | Filter by priority   |
| `sort`   | e.g. `-createdAt`, `title`      | Sort field           |
| `page`   | number (default: 1)             | Pagination page      |
| `limit`  | number (default: 10)            | Results per page     |

## Task Schema

```json
{
  "_id": "ObjectId",
  "title": "string (required, max 100)",
  "description": "string (max 500)",
  "status": "pending | in-progress | completed",
  "priority": "low | medium | high",
  "dueDate": "ISO date string | null",
  "createdAt": "ISO date string",
  "updatedAt": "ISO date string"
}
```

## Example Requests (curl)

```bash
# Create a task
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Build REST API","priority":"high","status":"in-progress"}'

# Get all pending tasks, newest first
curl "http://localhost:5000/api/tasks?status=pending&sort=-createdAt"

# Update status only
curl -X PATCH http://localhost:5000/api/tasks/<id>/status \
  -H "Content-Type: application/json" \
  -d '{"status":"completed"}'

# Delete a task
curl -X DELETE http://localhost:5000/api/tasks/<id>
```

## Response Format

All responses follow a consistent envelope:

```json
// Success
{ "success": true, "data": { ... } }

// Success (list)
{ "success": true, "total": 12, "page": 1, "pages": 2, "data": [ ... ] }

// Error
{ "success": false, "message": "Error description" }
```

## Middleware Layers

1. **CORS** – allows cross-origin requests from any origin (configure as needed)
2. **express.json** – parses JSON request bodies
3. **morgan** – HTTP request logging in dev mode
4. **notFound** – returns 404 for undefined routes
5. **errorHandler** – global error handler; includes stack trace in development
