# Study Planner AI

A Full Stack personal study management system built with **React**, **Node.js/Express**, and **MongoDB**.
Users can register and log in securely, manage courses and tasks, track overall study progress, and generate AI-powered study plan suggestions tailored to their goals and available time.

---

## Features

- **User Authentication:** Register and login with hashed passwords (`bcryptjs`) and JWT (`Authorization: Bearer <token>`).
- **Protected Routes & Ownership Checks:** Every course and task operation is protected on both the server and the client; users can only access and modify their own data.
- **Course Management (CRUD):** Create, view, edit, and delete courses. Deleting a course cascades and removes all of its associated tasks.
- **Task Management (CRUD):** Create, edit, delete, and mark tasks as completed with due dates.
- **Progress Dashboard:** Displays real-time counts of open tasks, completed tasks, and overall completion percentage.
- **AI Study Plan Generator:** Enter a study goal and available hours inside any course to receive an ordered JSON study plan. Users can select specific suggestions, assign a due date, and save them as regular tasks.
- **Modular AI Provider Switching:** Supports **OpenAI**, **Google Gemini**, and a **Mock** provider for local development via `.env` flags.

---

## Tech Stack

- **Frontend:** React (Vite), React Router DOM, CSS
- **Backend:** Node.js (ES Modules), Express, Mongoose
- **Database:** MongoDB (local or Atlas)
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors`
- **AI Integration:** Google Gemini API (`@google/genai`) / OpenAI API (`openai`)

---

## Project Structure

```text
StudyPlannerAI/
├── client/                  # React (Vite) frontend
│   └── src/
│       ├── api/             # Centralized fetch client with Bearer token
│       ├── components/      # ProtectedRoute component
│       ├── context/         # AuthContext for JWT & user state
│       └── pages/           # AuthPage, DashboardPage, CoursePage
├── server/                  # Node.js / Express backend
│   ├── config/              # Default non-sensitive configuration
│   ├── controllers/         # Request handlers (auth, courses, tasks, AI)
│   ├── middlewares/         # JWT auth & request logging middlewares
│   ├── models/              # Mongoose schemas (User, Course, Task)
│   ├── routes/              # Express API routes
│   ├── services/            # DB, bcrypt, token, and AI services
│   ├── utils/               # Centralized error handler
│   └── server.js            # Entry point
├── LICENSE
└── README.md
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) running locally or a MongoDB Atlas connection string
- An API key for Google Gemini or OpenAI (optional if using mock mode for local testing)

### 1. Clone the repository

```bash
git clone https://github.com/EthanA120/StudyPlannerAI.git
cd StudyPlannerAI
```

### 2. Server Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server/` directory:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/StudyPlanner
JWT_SECRET=your_super_secret_key_change_me
TOKEN_EXPIRES_IN=4h

# AI Provider Settings (enable one)
USE_MOCK_AI=false
USE_GEMINI_AI=true
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite

# Optional OpenAI fallback
OPENAI_API_KEY=your_openai_api_key_here
```

Start the server:

```bash
npm run dev
```

The server will run on `http://localhost:5000`.

### 3. Client Setup

Open a new terminal window:

```bash
cd client
npm install
```

Create a `.env` file inside the `client/` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the React app:

```bash
npm run dev
```

The client will run on `http://localhost:5173`.

---

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Authenticate and receive a JWT token

### Courses (Protected)
- `GET /api/courses` — Get all courses for the authenticated user
- `POST /api/courses` — Create a new course
- `PUT /api/courses/:id` — Update a course
- `DELETE /api/courses/:id` — Delete a course and all its tasks

### Tasks (Protected)
- `GET /api/courses/:id/tasks` — Get all tasks for a specific course
- `POST /api/courses/:id/tasks` — Create a task inside a course
- `PUT /api/tasks/:id` — Update a task or toggle completion
- `DELETE /api/tasks/:id` — Delete a task

### AI Study Plan (Protected)
- `POST /api/courses/:id/plan` — Generate study plan suggestions (body: `{ goal, availableHours }`)

---

## License

This project is licensed under the MIT License — see the [LICENSE](./LICENSE) file for details.