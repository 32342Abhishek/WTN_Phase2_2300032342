# Day 33 — Angular Material and Angular Evaluation

Wipro TalentNext hands-on lab — Student Management System theme.

## Objectives
- Install Angular Material and use its toolbar, sidenav, table, paginator, sort, form fields, inputs, buttons and dialogs.
- Build a Student Management Dashboard with full CRUD against the REST API.

## Exercises covered
- [x] Exercise 1: Angular Material installed (`@angular/material` + `@angular/cdk` 18.2.x, indigo-pink prebuilt theme)
- [x] Exercise 2: MatToolbar, MatSidenav, MatTable, MatPaginator, MatSort, MatFormField, MatInput, MatButton, MatDialog — all in use
- [x] Exercise 3: Student Management Dashboard (`src/app/dashboard/`) with filter, sorting and pagination
- [x] Exercise 4: All CRUD REST APIs integrated (GET/POST/PUT/DELETE via StudentService)
- [x] Exercise 5: Angular mini-project complete — this dashboard is the evaluation piece

## How to run
```bash
cd Day-33-Angular-Material-Dashboard
npm install
npx ng serve
```
Then open http://localhost:4200/ in your browser. (`npm start` does the same thing.)

Material is already in `package.json`; to add it to a fresh app yourself the command is `npx ng add @angular/material`.

## What to try
1. Sort by Marks, filter by 'cse', and page through the table with the paginator.
2. Add a student through the dialog (try invalid email/marks first to see mat-error messages).
3. Edit and delete a student; delete asks for confirmation in a MatDialog.
4. Toggle the sidenav with the Menu button in the toolbar.
5. Run once with the backend stopped and once with it running — compare the banner.

## Screenshot to capture
The dashboard table with toolbar/sidenav visible; capture the Add Student dialog as a second shot.
Save it in the `screenshots/` folder (see `screenshots/README.md`). No screenshot is
included for you — capture your own running app for the daily submission.

## Notes
**Fallback honesty:** if the backend is unreachable, the service falls back
to an in-memory list so the dashboard can still be demonstrated, and the UI
shows a yellow banner saying the data is fallback-only and NOT saved to MySQL.
With the backend running, a green line confirms live API data and every
mutation goes through REST (the list is reloaded after each change).
`apiBaseUrl` works as in Day 31. Material theme: the prebuilt
`indigo-pink` theme is loaded in `angular.json` styles, and
`provideAnimationsAsync()` enables Material animations.
