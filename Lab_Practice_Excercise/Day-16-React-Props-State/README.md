# Day 16 - React Props and State

Wipro TalentNext — React JS Hands-on Lab Exercises. Student Management System theme.

## Objectives
- Pass student id, name, department and marks through props
- Manage component state with useState
- Build counter, marks calculator and student search applications

## Exercises covered
- [x] Exercise 1: StudentCard receives studentId, studentName, department and marks as props
- [x] Exercise 2: Counter application using useState
- [x] Exercise 3: Marks calculator - enter marks, total, average, Pass/Fail
- [x] Exercise 4: Student search application using state

## How to run
```bash
cd Day-16-React-Props-State
npm install
npm run dev
```
Then open the URL Vite prints (see `vite.config.js` for the port).
Build check: `npm run build`. Requires Node.js 18+ and npm (check with `node -v` and `npm -v`).

## What to try
1. Type CSE in search, then a name.
2. Enter marks with one subject below 40 and check the result.
3. Try entering marks above 100 - input is rejected.

## Expected behaviour
Cards show props data; the counter changes on click; the calculator shows total/average/Pass-Fail once all marks are entered; search filters cards as you type.

## Screenshot to capture
- Marks calculator with total, average and result
- Student search filtering the cards
Save screenshots in `screenshots/` (see `screenshots/README.md`).
