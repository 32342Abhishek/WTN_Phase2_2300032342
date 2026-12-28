import { useState } from 'react';
import ControlledRegistrationForm from './components/ControlledRegistrationForm.jsx';
import UncontrolledRegistrationForm from './components/UncontrolledRegistrationForm.jsx';
import SubmittedStudents from './components/SubmittedStudents.jsx';
export default function App() {
  const [students, setStudents] = useState([]);
  const add = (s) => setStudents((list) => [...list, s]);
  return (<main className="container"><h1>Day 18 - Composable Components and Form Handling</h1>
    <ControlledRegistrationForm onSubmit={add} />
    <UncontrolledRegistrationForm onSubmit={add} />
    <SubmittedStudents students={students} />
  </main>);
}
