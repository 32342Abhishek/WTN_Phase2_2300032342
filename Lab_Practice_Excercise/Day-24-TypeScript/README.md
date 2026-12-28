# Day 24 — TypeScript Fundamentals

Wipro TalentNext hands-on lab. Standalone TypeScript (no framework) using the
Student Management theme that the Angular days build on.

## Objectives
- Install TypeScript and compile `.ts` files to JavaScript with `tsc`.
- Use variables, data types, arrays, functions, loops and conditions.
- Build a `Student` class, extend it (inheritance), and code against interfaces.

## Exercises covered
- [x] Exercise 1: Install TypeScript (local devDependency, see below)
- [x] Exercise 2: Variables, data types, arrays, functions, loops, conditions — `src/01-basics.ts`
- [x] Exercise 3: `Student` class with properties, constructor, methods — `src/02-student-class.ts`
- [x] Exercise 4: Inheritance (`GraduateStudent extends Student`) — `src/03-inheritance-interfaces.ts`
- [x] Exercise 5: Interfaces (`Person`, `Course`) — `src/03-inheritance-interfaces.ts`
- [x] Exercise 6: Array of `Student` objects displayed, filtered and sorted — `src/04-student-array.ts`

## How to run
```bash
cd Day-24-TypeScript
npm install          # installs TypeScript 5.5.x locally (Exercise 1)
npm start            # compiles with tsc, then runs dist/index.js (all exercises)
```
Run one exercise at a time with `npm run ex1`, `npm run ex2`, `npm run ex3`,
`npm run ex4`. `npm run build` only compiles, producing `dist/*.js` — open one
to see the JavaScript TypeScript generated.

## Expected console output (described)
`npm start` prints, in order:
1. The course name, total days, department list, the marks list and their
   average (`81.40`), then one line per student with a letter grade
   (92 → A, 78 → B, 85 → B, 64 → C, 88 → B), then the departments again from a
   `while` loop.
2. One student line: `#1 Ananya Sharma (CSE) <ananya@example.com> - 92 marks, grade A, PASS`.
3. The graduate student's introduction and details including the research topic.
4. All five students, one per line, in ID order.

`npm run ex4` additionally prints only the two CSE students, the five students
sorted by marks (92, 88, 85, 78, 64), and `Topper: Ananya Sharma with 92 marks`.

## What to try
1. Change a mark in `src/04-student-array.ts` to below 40 and re-run — grade
   becomes `F (fail)` and the result `FAIL`.
2. Try assigning a string to `totalDays` in `src/01-basics.ts` and run
   `npm run build` — read the compiler error, then undo it.
3. Add a `phone` property to `Student` and update every constructor call;
   notice how the compiler finds the places you missed.

## Screenshot to capture
Your terminal after `npm start`, showing the compiled output. Save it in
`screenshots/` (see `screenshots/README.md`). No screenshot is included — it
must show your own run.

## Notes
- `tsconfig.json` uses `strict` mode, so null/undefined and implicit-`any`
  mistakes are compile errors, not runtime surprises.
- Constructor parameter properties (`public studentId: number`) declare and
  assign the fields in one step.
