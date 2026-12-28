# Day 18 - Composable Components and Form Handling

Wipro TalentNext — React JS Hands-on Lab Exercises. Student Management System theme.

## Objectives
- Build a reusable Student Registration Form
- Implement controlled and uncontrolled components
- Validate required fields, email and roll number
- Display submitted student details

## Exercises covered
- [x] Exercise 1: Registration form with name, roll number, email, department, gender
- [x] Exercise 2: Controlled version (state per input)
- [x] Exercise 3: Uncontrolled version (FormData + ref)
- [x] Exercise 4: Validation - required fields, valid email, roll number pattern
- [x] Exercise 5: Submitted details displayed in a table

## How to run
```bash
cd Day-18-React-Forms
npm install
npm run dev
```
Then open the URL Vite prints (see `vite.config.js` for the port).
Build check: `npm run build`. Requires Node.js 18+ and npm (check with `node -v` and `npm -v`).

## What to try
1. Submit an empty form and read every error message.
2. Enter an invalid email and a roll number like `ab!`.
3. Submit one valid student from each form.

## Expected behaviour
Invalid submissions show field errors and add nothing; valid submissions from either form appear in the submitted-details table.

## Screenshot to capture
- Validation errors on an invalid submission
- Submitted students table with entries from both forms
Save screenshots in `screenshots/` (see `screenshots/README.md`).
