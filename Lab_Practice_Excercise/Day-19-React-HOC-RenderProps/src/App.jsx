import withLogger from './components/withLogger.jsx';
import StudentList from './components/StudentList.jsx';
import CourseList from './components/CourseList.jsx';
import DataProvider from './components/DataProvider.jsx';
import { students, courses } from './data/students.js';
const StudentListWithLogger = withLogger(StudentList, 'StudentList');
const CourseListWithLogger = withLogger(CourseList, 'CourseList');
export default function App() {
  return (<main className="container"><h1>Day 19 - Higher Order Components and Render Props</h1>
    <h2>1. withLogger HOC wrapping StudentList and CourseList</h2>
    <StudentListWithLogger students={students} />
    <CourseListWithLogger courses={courses} />
    <h2>2. Render props example</h2>
    <DataProvider data={students}>
      {({ loading, items }) => loading
        ? <p className="banner info">Loading students (simulated delay, local data)...</p>
        : <section className="card"><h3>Top students (rendered by the caller)</h3>
            <ol>{[...items].sort((a, b) => b.marks - a.marks).slice(0, 3)
              .map((s) => <li key={s.studentId}>{s.studentName} - {s.marks}</li>)}</ol></section>}
    </DataProvider>
    <p className="muted">See the README for the comparison of normal components, HOCs and render props.</p>
  </main>);
}
