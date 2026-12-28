# Day 28 — Nested Components and Component Communication

Wipro TalentNext hands-on lab — Student Management System theme.

## Objectives
- Split a page into parent/child components with one-way data flow.
- Pass data down with @Input and send events up with @Output/EventEmitter.
- Build a reusable StudentCard and render many of them.

## Exercises covered
- [x] Exercise 1: ParentComponent and ChildComponent (`src/app/parent/`, `src/app/child/`)
- [x] Exercise 2: Parent passes student info to child/card via `@Input`
- [x] Exercise 3: Child sends the selected student back via `@Output` + `EventEmitter<Student>`
- [x] Exercise 4: Reusable StudentCard component (`src/app/student-card/`)
- [x] Exercise 5: Parent displays multiple student cards with `@for`

## How to run
```bash
cd Day-28-Angular-Nested-Components
npm install
npx ng serve
```
Then open http://localhost:4200/ in your browser. (`npm start` does the same thing.)

## What to try
1. Click Select on different cards — the detail panel and the parent message update each time.
2. Click 'Send selected student to parent' in the child panel and read the confirmation message.
3. Add a sixth student to `SAMPLE_STUDENTS` in the model — a new card appears with no template change.

## Screenshot to capture
The card grid with one card selected and the child detail panel showing that student.
Save it in the `screenshots/` folder (see `screenshots/README.md`). No screenshot is
included for you — capture your own running app for the daily submission.

## Notes
Rule of thumb: the parent owns the data; children receive it read-only via `@Input` and ask for changes by emitting events. `student` on the card is a required input, so forgetting `[student]` is a compile error.
