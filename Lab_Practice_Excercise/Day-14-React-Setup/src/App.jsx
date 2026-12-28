import Welcome from './components/Welcome.jsx';
import ProjectStructure from './components/ProjectStructure.jsx';
const student = { studentId: 1, name: 'Abhishek Kumar', department: 'CSE',
  email: 'abhishek@example.com', course: 'Wipro TalentNext - Full Stack' };
export default function App() {
  return (<main className="container">
    <h1>Day 14 - Introduction to React and Project Setup</h1>
    <Welcome student={student} />
    <ProjectStructure />
    <section className="card"><h2>Commands used</h2>
      <pre>{`node -v && npm -v
npm create vite@latest student-react-app -- --template react
cd student-react-app
npm install
npm run dev`}</pre>
      <p className="muted">Create React App is deprecated for new projects, so this lab uses Vite,
      as suggested in the exercise document.</p>
    </section>
  </main>);
}
