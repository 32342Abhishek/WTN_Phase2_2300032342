# Day 37 - Frontend Development (React)

Implementation: [`../Capstone-Project/frontend/`](../Capstone-Project/frontend/README.md)
(React 18 + Vite + react-router-dom + Axios; Angular was the alternative -
React was chosen to reuse the Day 14-23 track).

## Exercises covered
1. Login Page - `src/pages/Login.jsx` (+ `Register.jsx` for account creation).
2. Student Registration Page - `src/pages/RegisterStudent.jsx` (course dropdown
   loaded from the API, client + server validation).
3. Student Dashboard - `src/pages/Dashboard.jsx` (counts, table, search,
   delete for ADMIN, Kafka notifications).
4. Course Management Page - `src/pages/Courses.jsx` (CRUD).
5. Marks Management Page - `src/pages/Marks.jsx` (CRUD + filter by student).
6. Integrate with backend REST APIs - all calls through the gateway (8080)
   via `src/api/axiosClient.js`; loading and error states on every page.
7. Store and send JWT - see `jwt-handling-notes.md`.

## Run this phase
Backend up first, then `cd ../Capstone-Project/frontend && npm install &&
npm run dev` -> http://localhost:5173. Login as admin/faculty/student and
compare which buttons appear per role. Add page screenshots to `screenshots/`.
