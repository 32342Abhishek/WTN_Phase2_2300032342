# Day 23 - React Student Management Mini-Project

Wipro TalentNext — React JS Hands-on Lab Exercises. Student Management System theme.

## Objectives
- Combine components, forms, routing and Axios CRUD into one application
- Handle loading and error states against the real backend API

## Exercises covered
- [x] Complete Student Management mini-project: dashboard with live stats
- [x] CRUD: add (/students/new), list + search (/students), details (/students/:id), edit (/students/:id/edit), delete with confirmation
- [x] Forms with validation (required, email, marks 0-100)
- [x] React Router navigation between all pages
- [x] Loading/error handling with retry; configurable VITE_API_BASE_URL; no fake data when backend is down

## How to run
```bash
cd Day-23-React-MiniProject
npm install
npm run dev
```
Then open the URL Vite prints (see `vite.config.js` for the port).
Build check: `npm run build`. Requires Node.js 18+ and npm (check with `node -v` and `npm -v`).

## What to try
1. With the Spring Boot backend running, add a student and see dashboard stats change.
2. Search, open details, edit marks, then delete a student.
3. Stop the backend and reload the dashboard to see the error + Retry flow.

## Expected behaviour
A complete routed CRUD application backed by the Spring Boot API; dashboard statistics are computed from real API data.

## Backend API contract
This frontend calls the Spring Boot Student REST API from the backend days:
`GET /students`, `GET /students/{id}`, `POST /students`, `PUT /students/{id}`,
`DELETE /students/{id}`, with JSON fields `studentId, studentName, department, email, marks`.
Set the backend address in `.env` (copy `.env.example`): `VITE_API_BASE_URL=http://localhost:8080`,
then restart `npm run dev`. The backend must allow CORS from the Vite origin
(e.g. `@CrossOrigin` on the controller). If the backend is not running, the app shows a
clear error with a Retry button - it never displays fake data as if it came from the API.
Search filters the loaded list by name/department/email on the client.

## Screenshot to capture
- Dashboard with statistics from the API
- Students page with search and actions
- Add/Edit student form
Save screenshots in `screenshots/` (see `screenshots/README.md`).
