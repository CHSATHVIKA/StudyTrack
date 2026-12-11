# StudyTrack

A study planner for students. Add your subjects, add tasks with a deadline and priority, tick them off when done, and see how far you are in each subject.

I built this because during exam prep it's easy to lose track of what's pending across many subjects. StudyTrack keeps it in one place and shows overdue tasks in red.

## Features
- Add / delete subjects
- Add, edit, delete tasks (title, subject, deadline, priority)
- Mark tasks as done
- Dashboard with progress per subject and overdue count
- Filter tasks by subject, status and priority
- Input validation with clear error messages

## Tech
React (Vite) · Node.js · Express · MongoDB (Mongoose)

## Project structure
```
client/            React app
  src/api.js       calls to the backend
  src/App.jsx      main page
  src/components/  Dashboard, SubjectPanel, TaskForm, TaskList
server/            Express API
  index.js         server setup + error handling
  models/          Subject, Task
  routes/          /api/subjects, /api/tasks
  tests/           validation tests
```

Flow: React → `/api/...` → Express route → Mongoose model → MongoDB

## API
| Method | Route | Use |
|---|---|---|
| GET / POST | `/api/subjects` | list / add subjects |
| PUT / DELETE | `/api/subjects/:id` | rename / delete a subject (and its tasks) |
| GET / POST | `/api/tasks` | list (filters: `subject`, `status`) / add tasks |
| PUT / DELETE | `/api/tasks/:id` | edit or mark done / delete a task |

## Run locally
Needs Node.js 18+ and a MongoDB connection string (MongoDB Atlas free tier works).

```bash
git clone https://github.com/CHSATHVIKA/StudyTrack.git
cd StudyTrack

cd server
npm install
cp .env.example .env    # add your MONGO_URI
npm run dev             # http://localhost:5000

cd ../client
npm install
npm run dev             # http://localhost:5173
```

Tests: `cd server && npm test`

## Testing
- Automated: model validation tests (`server/tests`)
- Manually tested: adding/editing/deleting subjects and tasks, marking done, filters, past-deadline and empty-field errors, invalid ids, server offline message

## Screenshots
![StudyTrack on desktop](docs/screenshots/desktop.png)

<img src="docs/screenshots/mobile.png" alt="StudyTrack on mobile" width="300">

## Known limitations
- No login yet, so all users share the same data
- Past-deadline check runs only when creating a task, not when editing
- Filtering is done in the browser

## Using Code0
_to be added_
