# WorkSphere

A full-stack project and task management web application built with **React**, **Bootstrap 5**, **Express**, and **MongoDB**.
---
## Features
- **Authentication**: Signup, Login, and protected routes using JWT stored in `localStorage` and React `useContext` (`AuthContext`).
- **Dashboard (`/tasks`)**:
  - Search projects and tasks in real time.
  - View **Projects** and **My Tasks** in clean card grids.
  - Create new projects and tasks directly via modals.
  - URL-based task filtering (`?owner=`, `?team=`, `?tags=`, `?project=`, `?status=`) and sorting.
- **Projects (`/projects` & `/projects/:id`)**:
  - Create and filter projects.
  - View tasks inside a project with priority sorting (`Low`, `Medium`, `High`), owner/tag/status filters, **Due On** dates, and task creation pre-linked to that project.
- **Teams (`/teams` & `/teams/:id`)**:
  - Create teams with initial members.
  - View team members and add registered users to a team.
- **Task Details (`/tasks/:id`)**:
  - Inspect full task details (project, team, owners, tags, due date, priority, time remaining, status).
  - Mark tasks as complete, edit fields, or delete tasks.
- **Reports (`/reports`)**:
  - Interactive **Chart.js** charts for work completed in the last week, pending work days by project, and closed tasks by team, owner, and project.
- **Settings (`/settings`)**:
  - View logged-in user details and log out.

---

## Tech Stack
- **Frontend**: React 19, Vite, React Router, Bootstrap 5, Bootstrap Icons, Axios, Chart.js (`react-chartjs-2`), React Context (`useContext`)
- **Backend**: Node.js, Express 5, Mongoose (MongoDB), JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
---

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
MONGO_URI=your_mongodb_connection_string
PORT=3000
JWT_SECRET=your_jwt_secret
```

Start the backend server:

```bash
npm run dev
```

> On startup, the backend seeds default teams (`Sales`, `Marketing`, `Development`, `Finance`) and default tags (`Urgent`, `Bug`, `UI`, `Feature`) if the collections are empty.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Update `baseURL` in `frontend/src/api/axiosInstance.js` if you want to point to your local backend (`http://localhost:3000`) instead of the deployed API URL.

---

## API Endpoints

| Resource | Method & Path | Description |
| --- | --- | --- |
| **Auth** | `POST /auth/signup` | Register a new user |
| | `POST /auth/login` | Login and receive JWT |
| | `GET /auth/me` | Get current user profile (protected) |
| **Tasks** | `GET /tasks` | List/filter tasks (`team`, `owner`, `tags`, `project`, `status`) |
| | `POST /tasks` | Create a new task |
| | `GET /tasks/:id` | Get single task details |
| | `POST /tasks/:id` / `PUT /tasks/:id` | Update a task |
| | `DELETE /tasks/:id` | Delete a task |
| **Projects** | `GET /projects`, `POST /projects` | List and create projects |
| **Teams** | `GET /teams`, `POST /teams` | List and create teams |
| | `GET /teams/:id` | Get team details & members |
| | `POST /teams/:id/members` | Add a registered user to a team |
| **Tags & Users** | `GET /tags`, `POST /tags`, `GET /users` | List/create tags and list registered users |
| **Reports** | `GET /report/last-week` | Tasks completed in the last 7 days |
| | `GET /report/pending` | Pending days total and breakdown by project |
| | `GET /report/closed-tasks` | Closed tasks grouped by team, owner, and project |
