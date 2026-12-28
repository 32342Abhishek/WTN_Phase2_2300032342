import { useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import StudentList from './components/StudentList.jsx';
import StudentDetails from './components/StudentDetails.jsx';
import { students } from './data/students.js';
export default function App() {
  const [selected, setSelected] = useState(students[0]);
  return (<>
    <Header />
    <main className="container">
      <StudentList students={students} onSelect={setSelected} selectedId={selected?.studentId} />
      <StudentDetails student={selected} />
    </main>
    <Footer />
  </>);
}
