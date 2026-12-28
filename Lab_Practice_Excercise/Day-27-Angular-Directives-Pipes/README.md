# Day 27 — Angular Directives and Pipes

Wipro TalentNext hands-on lab — Student Management System theme.

## Objectives
- Use built-in control flow and the traditional structural directives.
- Style conditionally with ngClass/ngStyle and format values with pipes.
- Filter a student list by department.

## Exercises covered
- [x] Exercise 1: `@if`, `@for`, `@switch` in the main table
- [x] Exercise 2: Traditional `*ngIf`, `*ngFor`, `[ngSwitch]`/`*ngSwitchCase` in the comparison card
- [x] Exercise 3: `[ngClass]` (topper/average row colours) and `[ngStyle]` (bold toppers)
- [x] Exercise 4: UpperCase, LowerCase, Date, Currency, Decimal (`number`) pipes — plus Percent
- [x] Exercise 5: Student List with department filtering (select + `filteredStudents`)

## How to run
```bash
cd Day-27-Angular-Directives-Pipes
npm install
npx ng serve
```
Then open http://localhost:4200/ in your browser. (`npm start` does the same thing.)

## What to try
1. Switch the department filter to CSE, ECE, ME and back to All — both lists update together.
2. Untick the details checkbox to hide the pipe-formatted columns (`@if`).
3. Change `fee` or `joinedDate` in the component and see the pipe output change format, not value.

## Screenshot to capture
The filtered student table (e.g. CSE only) with pipe-formatted fee/date columns visible.
Save it in the `screenshots/` folder (see `screenshots/README.md`). No screenshot is
included for you — capture your own running app for the daily submission.

## Notes
Pipes are pure formatting: `{{ fee | currency:'INR' }}` never changes `fee`. The traditional directives need `CommonModule`; the new `@if/@for/@switch` syntax is built in.
