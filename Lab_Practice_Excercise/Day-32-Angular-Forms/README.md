# Day 32 — Angular Forms

Wipro TalentNext hands-on lab — Student Management System theme.

## Objectives
- Build the same Student Registration form template-driven and reactive.
- Apply required/minLength/email/pattern/min/max validation with clear messages.
- Submit valid data to the Spring Boot REST API.

## Exercises covered
- [x] Exercise 1: Template-Driven form (`src/app/template-form/`, ngForm + ngModel)
- [x] Exercise 2: Reactive form (`src/app/reactive-form/`, FormBuilder + formControlName)
- [x] Exercise 3: Validations — Required, MinLength(3), Email, Pattern (roll number AB1234), Min(0)/Max(100)
- [x] Exercise 4: Per-field validation messages shown after touch/submit
- [x] Exercise 5: Submit to the REST API via HttpClient; success only on backend confirmation

## How to run
```bash
cd Day-32-Angular-Forms
npm install
npx ng serve
```
Then open http://localhost:4200/ in your browser. (`npm start` does the same thing.)

## What to try
1. Submit each form empty — every required message appears and nothing is sent.
2. Enter roll number `cs2026` (lowercase) and marks `150` — pattern and max errors appear.
3. With the backend stopped, submit valid data: you get an honest failure message, not a fake success.
4. Start the backend, submit again, and verify the new row via GET /students or MySQL.

## Screenshot to capture
One form showing validation messages, and (if your backend is up) the backend-confirmed success message.
Save it in the `screenshots/` folder (see `screenshots/README.md`). No screenshot is
included for you — capture your own running app for the daily submission.

## Notes
Template-driven keeps rules in HTML attributes and suits simple forms; reactive keeps the model in TypeScript, which scales and unit-tests better. Client-side validation is UX only — the backend must validate again (Day 04 `@Valid`). `apiBaseUrl` works as in Day 31.
