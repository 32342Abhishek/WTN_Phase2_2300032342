# Day 20 - Context API and React Router

Wipro TalentNext — React JS Hands-on Lab Exercises. Student Management System theme.

## Objectives
- Create Home, Student, Courses and About pages
- Navigate with React Router
- Share state with Context API
- Add an authentication context and a protected Student Dashboard route

## Exercises covered
- [x] Exercise 1: Home, Students, Courses and About pages
- [x] Exercise 2: Navigation using React Router (NavLink, Routes, Route)
- [x] Exercise 3: Context API (AppContext: institute name + header theme)
- [x] Exercise 4: User authentication context (AuthContext with login/logout)
- [x] Exercise 5: Protected route for the Student Dashboard

## How to run
```bash
cd Day-20-React-Context-Router
npm install
npm run dev
```
Then open the URL Vite prints (see `vite.config.js` for the port).
Build check: `npm run build`. Requires Node.js 18+ and npm (check with `node -v` and `npm -v`).

## What to try
1. Open Student Dashboard before logging in - you are redirected to Login, then back after login.
2. Change the institute name on About and watch the header update.
3. Logout and try the dashboard URL again.

## Expected behaviour
Navigation switches pages without reload; context values update everywhere; the dashboard is reachable only after (demo) login.

## Screenshot to capture
- Redirect to login when opening the dashboard logged out
- Dashboard after login
Save screenshots in `screenshots/` (see `screenshots/README.md`).
