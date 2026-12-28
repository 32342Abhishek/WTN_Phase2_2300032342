# Day 29 — Angular Lifecycle Methods

Wipro TalentNext hands-on lab — Student Management System theme.

## Objectives
- Know all eight lifecycle hooks and the order Angular calls them in.
- Load data in ngOnInit, react to input changes in ngOnChanges, clean up in ngOnDestroy.

## Exercises covered
- [x] Exercise 1: All hooks understood and implemented — ngOnChanges, ngOnInit, ngDoCheck, ngAfterContentInit, ngAfterContentChecked, ngAfterViewInit, ngAfterViewChecked, ngOnDestroy
- [x] Exercise 2: ngOnInit loads the student records (and starts a timer)
- [x] Exercise 3: ngOnChanges tracks the `counter` input via SimpleChanges
- [x] Exercise 4: ngOnDestroy clears the interval and releases the records
- [x] Exercise 5: Every hook observed through console.log (open DevTools)

## How to run
```bash
cd Day-29-Angular-Lifecycle
npm install
npx ng serve
```
Then open http://localhost:4200/ in your browser. (`npm start` does the same thing.)

## What to try
1. Open the console, reload, and read the hook order top to bottom.
2. Click 'Change @Input' — ngOnChanges fires with previous/current values.
3. Click 'Destroy component' — ngOnDestroy logs and the ticking stops; recreate it and the cycle restarts.

## Screenshot to capture
The page with the visible hook log, ideally next to the browser console showing [lifecycle] entries.
Save it in the `screenshots/` folder (see `screenshots/README.md`). No screenshot is
included for you — capture your own running app for the daily submission.

## Notes
Hook order: constructor → ngOnChanges → ngOnInit → ngDoCheck → ngAfterContentInit → ngAfterContentChecked → ngAfterViewInit → ngAfterViewChecked, then DoCheck/checked hooks repeat each cycle and ngOnDestroy runs once at the end. Never mutate view-bound state inside the checked hooks — Angular throws ExpressionChangedAfterItHasBeenCheckedError.
