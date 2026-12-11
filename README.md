# 📚 StudyTrack

A simple study planner for students. Add your subjects, add tasks with deadlines and priorities, tick them off, and see your progress per subject. Overdue tasks show up in red, so you never miss a deadline.

**Problem it solves:** students preparing for exams juggle many subjects and forget deadlines. StudyTrack keeps every subject's tasks in one place and shows at a glance what is done, what is pending and what is overdue.

## Features
- Add and delete subjects (deleting a subject also deletes its tasks)
- Add, edit, delete tasks with a title, subject, deadline and priority (High / Medium / Low)
- Mark tasks done / not done
- Dashboard: total, done and overdue counts, plus a progress bar for each subject
- Filter tasks by subject, status and priority
- Overdue tasks highlighted in red
- Validation on both sides, with clear error messages (empty title, missing subject, past deadline, wrong priority, invalid id)

## Tech stack
| Part | Technology |
|---|---|
| Frontend | React (Vite) |
| Backend | Node.js, Express.js |
| Database | MongoDB (Atlas), Mongoose |
| Tests | Node.js built-in test runner |

## Architecture
```
React (client)  --fetch /api/...-->  Express (server)  --Mongoose-->  MongoDB
  components/                          routes/   (API endpoints)
  api.js (all server calls)            models/   (schemas + validation)
                                       index.js  (setup + error handler)
```

```
StudyTrack/
├── client/                 React frontend
│   └── src/
│       ├── api.js          every call to the backend
│       ├── App.jsx         main page, holds the data
│       └── components/     Dashboard, SubjectPanel, TaskForm, TaskList
└── server/                 Express backend
    ├── index.js            server setup, MongoDB connection, error handler
    ├── models/             Subject.js, Task.js (schemas + validation rules)
    ├── routes/             subjects.js, tasks.js (API endpoints)
    └── tests/              validation tests
```

### API
| Method | Endpoint | What it does |
|---|---|---|
| GET | `/api/subjects` | List subjects |
| POST | `/api/subjects` | Add a subject `{ name }` |
| PUT | `/api/subjects/:id` | Rename a subject |
| DELETE | `/api/subjects/:id` | Delete a subject and its tasks |
| GET | `/api/tasks?subject=&status=` | List tasks (optional filters), nearest deadline first |
| POST | `/api/tasks` | Add a task `{ title, subject, deadline, priority }` |
| PUT | `/api/tasks/:id` | Edit a task or mark it done |
| DELETE | `/api/tasks/:id` | Delete a task |

Errors always come back as `{ "message": "..." }` with status 400 (bad input), 404 (not found) or 500 (server error).

## Setup
You need Node.js 18+ and a MongoDB connection string (a free MongoDB Atlas cluster works).

```bash
git clone <this-repo-url>
cd StudyTrack

# backend
cd server
npm install
cp .env.example .env      # then put your MongoDB connection string in .env

# frontend
cd ../client
npm install
```

## Run
Open two terminals:

```bash
# terminal 1: backend on http://localhost:5000
cd server
npm run dev

# terminal 2: frontend on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173.

Run the tests:
```bash
cd server
npm test
```

## Testing
**Automated** (`server/tests/validation.test.js`): checks the model rules: subject name required; task title, subject and deadline required; priority must be High/Medium/Low; defaults are Medium and not done.

**Manual test checklist** (main workflows):
- [ ] Add a subject → appears in the list and the dashboard
- [ ] Add an empty subject → nothing is sent
- [ ] Add a task with all fields → appears in the list, sorted by deadline
- [ ] Add a task with a past deadline → error "Deadline cannot be in the past"
- [ ] Edit a task → changes saved
- [ ] Tick a task → shows as done, progress bar goes up
- [ ] Task with a passed deadline and not done → shown in red, counted as overdue
- [ ] Filters by subject, status, priority → list updates
- [ ] Delete a task / subject → removed (subject also removes its tasks)
- [ ] Stop the backend → page shows "Cannot reach the server"

## Screenshots
_(add screenshots here)_

## Known limitations
- No login: everyone using the same database sees the same data.
- When editing a task, the past-deadline check is not applied (so old tasks can still be edited).
- Filters run in the browser; fine for a personal list, not for thousands of tasks.
- Only the model validation has automated tests; the API flows were tested by hand.

## AI development experience (Code0)
_(fill in after using Code0: 3–5 real tasks, what you asked, how it helped, what you checked yourself, final result)_

1.
2.
3.
