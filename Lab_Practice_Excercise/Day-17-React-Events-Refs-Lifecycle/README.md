# Day 17 - React Events, Refs and Lifecycle

Wipro TalentNext — React JS Hands-on Lab Exercises. Student Management System theme.

## Objectives
- Handle onClick, onChange and onSubmit events
- Use useRef to focus inputs, read values and access DOM nodes
- Compare class lifecycle methods with useEffect

## Exercises covered
- [x] Exercise 1: Application with onClick, onChange and onSubmit
- [x] Exercise 2: useRef to focus an input, read its value and access a DOM element
- [x] Exercise 3: componentDidMount, componentDidUpdate, componentWillUnmount in a class component
- [x] Exercise 4: Equivalent functionality using useEffect with cleanup

## How to run
```bash
cd Day-17-React-Events-Refs-Lifecycle
npm install
npm run dev
```
Then open the URL Vite prints (see `vite.config.js` for the port).
Build check: `npm run build`. Requires Node.js 18+ and npm (check with `node -v` and `npm -v`).

## What to try
1. Open DevTools console, then mount/unmount both lifecycle components.
2. Click Focus input, type, then Read value via ref.
3. Submit the event form with and without a name.

## Expected behaviour
Events update the UI immediately; refs focus/read/style DOM nodes without state; lifecycle logs appear in order and unmount messages appear in the console.

## Screenshot to capture
- Event and ref demos in use
- Lifecycle log after updating the count a few times
Save screenshots in `screenshots/` (see `screenshots/README.md`).
