import StudentCard from './components/StudentCard.jsx';
import Counter from './components/Counter.jsx';
import MarksCalculator from './components/MarksCalculator.jsx';
import StudentSearch from './components/StudentSearch.jsx';
import { students } from './data/students.js';
export default function App() {
  return (<main className="container"><h1>Day 16 - React Props and State</h1>
    <section><h2>StudentCard using props</h2><div className="grid">
      {students.map((s) => <StudentCard key={s.studentId} studentId={s.studentId}
        studentName={s.studentName} department={s.department} marks={s.marks} />)}
    </div></section>
    <Counter /><MarksCalculator /><StudentSearch students={students} />
  </main>);
}
