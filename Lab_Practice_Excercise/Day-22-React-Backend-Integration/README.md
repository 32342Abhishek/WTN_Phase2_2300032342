# Day 22 - ReactJS Evaluation and Backend Integration

Wipro TalentNext — React JS Hands-on Lab Exercises. Student Management System theme.

## Objectives
- Connect React to Spring Boot REST APIs with Axios
- Implement registration, list, update, delete and search
- Display loading and error messages

## Exercises covered
- [x] Exercise 1: Axios integration with Spring Boot API (src/services/studentApi.js, VITE_API_BASE_URL)
- [x] Exercise 2: Student registration, list, update, delete and search
- [x] Exercise 3: Loading and error states, including a clear message when the backend is down
- [x] Exercise 4: Mini-project is completed as Day 23

## How to run
```bash
cd Day-22-React-Backend-Integration
npm install
npm run dev
```
Then open the URL Vite prints (see `vite.config.js` for the port).
Build check: `npm run build`. Requires Node.js 18+ and npm (check with `node -v` and `npm -v`).

## What to try
1. Start the Spring Boot backend, then register a student here and verify it with GET /students.
2. Stop the backend and reload - check the error message and Retry button.
3. Edit and delete a student; search by department.

## Expected behaviour
With the backend running, CRUD operations reflect in the list immediately. Without it, a clear error explains how to start/configure the backend - no fake data is shown.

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
- Student list loaded from the Spring Boot API
- Error banner shown while the backend is stopped
Save screenshots in `screenshots/` (see `screenshots/README.md`).
