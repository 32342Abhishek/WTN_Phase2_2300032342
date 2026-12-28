# Day 31 — Angular Routing and REST API Integration

Wipro TalentNext hands-on lab — Student Management System theme.

## Objectives
- Define routes including a dynamic /students/:id route.
- Navigate with RouterLink and render pages in a RouterOutlet.
- Call the Spring Boot REST API with HttpClient, with loading and error states.

## Exercises covered
- [x] Exercise 1: Routes `/home`, `/students`, `/students/:id`, `/add-student` (`src/app/app.routes.ts`)
- [x] Exercise 2: `RouterLink`/`RouterLinkActive` nav + `<router-outlet>` in AppComponent
- [x] Exercise 3: Dynamic routing — details page reads `:id` via ActivatedRoute
- [x] Exercise 4: HttpClient (`provideHttpClient`) to the Spring Boot API, base URL in `src/environments/environment.ts`
- [x] Exercise 5: Student records displayed from the backend/MySQL through the API (no local data)
- [x] Exercise 6: Loading messages, error messages and a Retry button

## How to run
```bash
cd Day-31-Angular-Routing-REST
npm install
npx ng serve
```
Then open http://localhost:4200/ in your browser. (`npm start` does the same thing.)

## What to try
1. With no backend running, open /students — you should see the error state, not fake rows. Screenshot that too.
2. Start your Spring Boot student API (Day 01-06 app or the gateway), set `apiBaseUrl` to match, reload /students.
3. Click Details on a row and check the URL is /students/<id>; edit the id in the address bar.
4. Add a student and confirm you land back on the list with the new record from the API.

## Screenshot to capture
The /students page loaded from your running backend; a second shot of the error state with the backend stopped is good evidence for Exercise 6.
Save it in the `screenshots/` folder (see `screenshots/README.md`). No screenshot is
included for you — capture your own running app for the daily submission.

## Notes
`environment.apiBaseUrl` defaults to `http://localhost:8080/api`, i.e. calls
go to `GET http://localhost:8080/api/students` (the Spring Cloud Gateway route
from Day 10). Running the plain Day 01-06 app instead? Its endpoints are
`/students`, so set `apiBaseUrl: 'http://localhost:8080'`. The backend must
allow CORS from `http://localhost:4200` (e.g. `@CrossOrigin` on the
controller) or the browser will block the calls. Nothing in this app fakes a
successful response: if the API is down you get an error message, and the
Add form only navigates after the POST succeeds.
