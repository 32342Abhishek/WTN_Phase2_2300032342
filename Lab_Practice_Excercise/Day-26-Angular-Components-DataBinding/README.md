# Day 26 — Angular Components and Data Binding

Wipro TalentNext hands-on lab — Student Management System theme.

## Objectives
- Create a StudentComponent and a Student Profile page.
- Use all four binding forms: interpolation, property, event and two-way.

## Exercises covered
- [x] Exercise 1: StudentComponent (`src/app/student/student.component.ts`)
- [x] Exercise 2: Interpolation `{{ student.studentName }}`
- [x] Exercise 3: Property binding `[src]`, `[alt]`, `[disabled]`
- [x] Exercise 4: Event binding `(click)` on both buttons
- [x] Exercise 5: Two-way binding `[(ngModel)]` for name and marks (FormsModule)
- [x] Exercise 6: Student Profile page showing name, department, email, marks, grade, result

## How to run
```bash
cd Day-26-Angular-Components-DataBinding
npm install
npx ng serve
```
Then open http://localhost:4200/ in your browser. (`npm start` does the same thing.)

## What to try
1. Type in the name box — the profile heading updates on every keystroke (two-way binding).
2. Set marks below 40 and watch grade/result change to F / FAIL.
3. Click 'Save profile', then edit a field: the button re-enables because the profile is unsaved again.

## Screenshot to capture
The Student Profile page after editing the name/marks, showing the updated grade.
Save it in the `screenshots/` folder (see `screenshots/README.md`). No screenshot is
included for you — capture your own running app for the daily submission.

## Notes
Binding directions: interpolation and property binding flow component → view; event binding flows view → component; `[(ngModel)]` ("banana in a box") is both. `ngModel` needs `FormsModule` imported by the standalone component.
