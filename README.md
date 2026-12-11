# StudyTrack

A study planner for students. Add your subjects, add tasks with a deadline and priority, tick them off when done, and see how far you are in each subject.

I built this because during exam prep it's easy to lose track of what's pending across many subjects. StudyTrack keeps it in one place and shows overdue tasks in red.

## Features
- Add / delete subjects (no duplicate names, case-insensitive)
- Add, edit, delete tasks (title, subject, deadline, priority)
- Tick tasks as done
- Dashboard: total / done / pending / overdue, overall progress and progress per subject
- "Due today" and "Overdue" labels
- Search tasks by title, filter by subject, status and priority, sort by deadline, priority or newest
- Input validation on both sides, with clear error messages
- Works on mobile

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
- The duplicate-subject check is in the API, not a unique database index, so two requests at the exact same moment could both pass
- "Today" is worked out on the server's clock, so a server in a different timezone could be a day off around midnight
- Search, filters and sorting run in the browser (fine for a personal list)
- Automated tests cover the model rules; the API flows were tested manually

## AI development with Code0 (CodeZero)
I used the CodeZero VS Code extension (with Claude Code as the agent) on the existing code. For each task I checked the result myself before keeping it. The commits made through CodeZero are marked `Co-authored-by: Code-Zero`, and its plan record is in `.code0/tasks/`.

**1. Understanding the codebase**
- Asked it to explain the folder structure and the full flow when a task is added (React form → API → MongoDB → back), and to point out weak spots.
- It mapped the flow step by step with file and line references, and found real issues: a timezone bug in deadlines, double-click creating two tasks, the edit route skipping the checks the add route does, and stale edit state after a delete.
- I traced the flow myself to confirm it. The timezone bug was real but invisible in IST, which is why my own testing missed it.

**2. Debugging and fixing those bugs**
- Asked it to fix the four issues simply.
- It treated deadlines as plain `YYYY-MM-DD` dates on both sides, added a `saving` flag to block double submits, moved the subject and deadline checks into one helper shared by add and edit, and reset the edit form when its task disappears.
- It also chose to check the deadline on edit only when it changes, so an overdue task can still be renamed. I agreed with that.
- I verified on the running app: a task due today is accepted, past and invalid dates are rejected, editing to a past date or a missing subject is rejected, and renaming an overdue task works.

**3. New features (plan → review → build)**
- Asked for: no duplicate subject names, search by title, a sort dropdown, and disabling the subject button while saving.
- It wrote a plan first, with approach, risks and how to verify. I reviewed and approved it, and it then built it as four separate commits.
- For the case-insensitive check it used a MongoDB collation instead of a regex.
- I tested "Physics" vs "  physics " (rejected), renaming a subject to its own name in different case (allowed), every sort order, and search.

**What I learned:** it was most useful for finding bugs I hadn't thought about, and for planning before coding. I still had to check every change myself: it flagged its own trade-offs (like the duplicate check not being a database index), and I've listed those in Known limitations.

The UI design, navbar and screenshots were done separately, without CodeZero.
