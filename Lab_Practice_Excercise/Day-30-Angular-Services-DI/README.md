# Day 30 — Angular Services and Dependency Injection

Wipro TalentNext hands-on lab — Student Management System theme.

## Objectives
- Move student data out of the component into a StudentService.
- Inject the service and perform full CRUD through it.
- Understand how Angular's injector provides shared instances.

## Exercises covered
- [x] Exercise 1: StudentService created (`src/app/services/student.service.ts`, `@Injectable({providedIn:'root'})`)
- [x] Exercise 2: Student data moved from StudentComponent into the service
- [x] Exercise 3: Service injected into StudentComponent via its constructor
- [x] Exercise 4: `getStudents()`, `getStudentById()`, `addStudent()`, `updateStudent()`, `deleteStudent()` — all wired to the UI
- [x] Exercise 5: Dependency injection explained in the notes below

## How to run
```bash
cd Day-30-Angular-Services-DI
npm install
npx ng serve
```
Then open http://localhost:4200/ in your browser. (`npm start` does the same thing.)

## What to try
1. Add a student — the service assigns the next ID and the table refreshes.
2. Edit a row, change the marks, update; then delete a row.
3. Delete every student, then add one back (IDs keep increasing — the service remembers).

## Screenshot to capture
The student table plus the add/update form, after adding or editing a student.
Save it in the `screenshots/` folder (see `screenshots/README.md`). No screenshot is
included for you — capture your own running app for the daily submission.

## Notes
**Dependency injection, in one paragraph:** instead of a component writing
`new StudentService()` (tight coupling, a private copy of the data), it declares
`constructor(private studentService: StudentService) {}` and Angular's injector
supplies the instance. `@Injectable({ providedIn: 'root' })` registers the
service once for the whole app, so every component shares the same data. That
also makes the component easy to test: a test can inject a fake service.
Tomorrow (Day 31) this in-memory service is replaced by HttpClient calls to the
Spring Boot API — the component-facing idea stays the same.
