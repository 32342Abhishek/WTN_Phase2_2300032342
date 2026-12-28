# Day 14 - Introduction to React and Project Setup

Wipro TalentNext — React JS Hands-on Lab Exercises. Student Management System theme.

## Objectives
- Install/verify Node.js and npm
- Create a React app with Vite
- Understand the project structure
- Create a Welcome component showing student information

## Exercises covered
- [x] Exercise 1: Node.js/npm verified with node -v and npm -v (see README commands)
- [x] Exercise 2: React application created with Vite (react template)
- [x] Exercise 3: package.json, src, public, App.jsx and main.jsx explained in the ProjectStructure component
- [x] Exercise 4: Welcome component displays student information

## How to run
```bash
cd Day-14-React-Setup
npm install
npm run dev
```
Then open the URL Vite prints (see `vite.config.js` for the port).
Build check: `npm run build`. Requires Node.js 18+ and npm (check with `node -v` and `npm -v`).

## What to try
1. Change the student object in src/App.jsx and watch the page update (hot reload).
2. Open package.json and identify scripts vs dependencies.
3. Add a second <Welcome /> with different data.

## Expected behaviour
The page shows a welcome card with the student's details, a table explaining every project file, and the setup commands.

## Screenshot to capture
- Welcome card with student information
- Terminal showing npm run dev and the local URL
Save screenshots in `screenshots/` (see `screenshots/README.md`).
