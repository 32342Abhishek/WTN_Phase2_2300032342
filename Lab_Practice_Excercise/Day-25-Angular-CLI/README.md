# Day 25 — Angular Overview and Angular CLI

Wipro TalentNext hands-on lab — Student Management System theme.

## Objectives
- Install Node.js and the Angular CLI and create an Angular application.
- Understand the generated project structure.
- Create Header, Footer, Home and Student components.

## Exercises covered
- [x] Exercise 1: Install Node.js and Angular CLI (commands below; CLI is also a local devDependency)
- [x] Exercise 2: Create an Angular application (`ng new` commands below; this folder is that app)
- [x] Exercise 3: Understand src, app, assets, angular.json, package.json, main.ts (Home page + notes)
- [x] Exercise 4: Header, Footer, Home and Student components (`src/app/components/`)

## How to run
```bash
cd Day-25-Angular-CLI
npm install
npx ng serve
```
Then open http://localhost:4200/ in your browser. (`npm start` does the same thing.)

To create a brand-new app from scratch instead (Exercise 2), use `npm install -g @angular/cli`, then `ng new student-angular-app`, `cd student-angular-app`, `ng serve -o`.

## What to try
1. Run `npx ng generate component components/about` and add `<app-about>` to `app.component.ts` — that is how the CLI scaffolds a component.
2. Change the heading text in `header.component.ts` and watch the dev server reload.
3. Run `npx ng build` and look at the generated files in `dist/` (do not commit `dist/`).

## Screenshot to capture
The running app at http://localhost:4200/ showing header, home card, student table and footer.
Save it in the `screenshots/` folder (see `screenshots/README.md`). No screenshot is
included for you — capture your own running app for the daily submission.

## Notes
The commands from the lab sheet, for creating a fresh app yourself:

```bash
npm install -g @angular/cli
ng new student-angular-app
cd student-angular-app
ng serve -o
```

This folder already contains the finished app, so `npm install` + `npx ng serve`
is all you need here. Project structure:

| Path | Purpose |
|---|---|
| `src/main.ts` | Entry point; `bootstrapApplication(AppComponent)` starts the app |
| `src/index.html` | Host page containing `<app-root>` |
| `src/app/` | Components (`app.component.ts` is the root), models, services |
| `src/styles.css` | Global styles |
| `angular.json` | Build/serve configuration used by the CLI |
| `package.json` | Angular 18 dependencies and `start`/`build` scripts |
| `tsconfig.json` / `tsconfig.app.json` | TypeScript compiler options |

Components here are **standalone** (Angular 18 default): each declares
`standalone: true` and lists its own `imports`, so there is no `AppModule`.
