# Day 15 - React Components and JSX

Wipro TalentNext — React JS Hands-on Lab Exercises. Student Management System theme.

## Objectives
- Split a page into Header, Footer, StudentList and StudentDetails components
- Build a reusable StudentCard
- Use component composition to display 5 student records

## Exercises covered
- [x] Exercise 1: Header, Footer, StudentList and StudentDetails components created
- [x] Exercise 2: All components displayed inside App.jsx
- [x] Exercise 3: Reusable StudentCard component
- [x] Exercise 4: 5 student records displayed using component composition (list maps to cards)

## How to run
```bash
cd Day-15-React-Components
npm install
npm run dev
```
Then open the URL Vite prints (see `vite.config.js` for the port).
Build check: `npm run build`. Requires Node.js 18+ and npm (check with `node -v` and `npm -v`).

## What to try
1. Click View details on different cards.
2. Add a 6th student in src/data/students.js.
3. Notice StudentCard is written once and reused 5 times.

## Expected behaviour
Header and footer frame a grid of 5 student cards; clicking a card shows that student's full details below.

## Screenshot to capture
- Grid of 5 student cards
- Student details panel after selecting a student
Save screenshots in `screenshots/` (see `screenshots/README.md`).
