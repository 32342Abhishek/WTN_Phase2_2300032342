# Day 19 - Higher Order Components and Render Props

Wipro TalentNext — React JS Hands-on Lab Exercises. Student Management System theme.

## Objectives
- Create a withLogger Higher Order Component
- Wrap StudentList and CourseList with it
- Build a render props example
- Compare normal components, HOCs and render props

## Exercises covered
- [x] Exercise 1: withLogger HOC created
- [x] Exercise 2: withLogger wraps StudentList and CourseList
- [x] Exercise 3: Render props example (DataProvider with function-as-children)
- [x] Exercise 4: Comparison documented below

## How to run
```bash
cd Day-19-React-HOC-RenderProps
npm install
npm run dev
```
Then open the URL Vite prints (see `vite.config.js` for the port).
Build check: `npm run build`. Requires Node.js 18+ and npm (check with `node -v` and `npm -v`).

## What to try
1. Open the console and reload to see withLogger mount/render logs.
2. Watch the render-props section switch from loading to top students.
3. Change the render function to show a table instead of a list - DataProvider does not change.

## Expected behaviour
Both lists render with a logger banner and console logs; the render-props section shows a loading message, then the top 3 students.

## Comparison: normal components vs HOC vs render props
| Aspect | Normal component | Higher Order Component | Render props |
| --- | --- | --- | --- |
| Idea | A function/class that returns JSX from props | A function that takes a component and returns an enhanced component | A component that takes a function as a prop/children and calls it with data |
| Reuses | UI markup | Behaviour (logging, auth checks, data fetching) across many components | Logic/state, while the caller controls the UI |
| Example here | `StudentList` | `withLogger(StudentList)` | `DataProvider` with `{({loading, items}) => ...}` |
| Strength | Simple, explicit | Wrap once, apply everywhere; wrapped component stays unchanged | Very flexible rendering; logic and UI clearly separated |
| Watch out for | Logic duplicated in every component | Extra wrapper layers ("wrapper hell"), prop name collisions | Nested functions can hurt readability; re-renders on inline functions |
| Modern note | Default choice | Still common in libraries | Often replaced by custom hooks today, but still useful to understand |

## Screenshot to capture
- Both lists with withLogger banners
- Console showing withLogger output
Save screenshots in `screenshots/` (see `screenshots/README.md`).
