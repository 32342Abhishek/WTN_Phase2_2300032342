# Day 21 - Routing Transitions and NodeJS

Wipro TalentNext — React JS Hands-on Lab Exercises. Student Management System theme.

## Objectives
- Implement nested and dynamic routing
- Navigate between pages (links and useNavigate)
- Create a plain Node.js http server returning student JSON
- Understand Node modules, npm, buffers, streams and fs

## Exercises covered
- [x] Exercise 1: Nested routing (Layout + StudentsLayout with Outlet)
- [x] Exercise 2: Dynamic routing using student ID (/students/:id with useParams)
- [x] Exercise 3: Navigation between pages (NavLink, Link, useNavigate)
- [x] Exercise 4: Basic Node.js server using the http module (node-server/server.js)
- [x] Exercise 5: Modules, npm, buffers, streams and fs - notes plus runnable examples in node-server/examples
- [x] Exercise 6: Node server returns student information in JSON (/students, /students/:id)

## How to run
```bash
cd Day-21-React-Routing-NodeJS
npm install
npm run dev
```
Then open the URL Vite prints (see `vite.config.js` for the port).
Build check: `npm run build`. Requires Node.js 18+ and npm (check with `node -v` and `npm -v`).

## What to try
1. Click student names and watch only the nested child route change; edit the URL to /students/99.
2. Start the Node server and open /students and /students/2 in the browser.
3. Run each example script in node-server (npm run modules / buffers / streams / fs).

## Expected behaviour
The React app navigates through nested/dynamic routes; the Node server answers JSON on port 4000; each example script prints its concept output.

## Node.js part
See `node-server/README.md` for server and example commands and concept notes.

## Screenshot to capture
- Nested student route showing one student's details
- Browser showing JSON from http://localhost:4000/students
Save screenshots in `screenshots/` (see `screenshots/README.md`).
