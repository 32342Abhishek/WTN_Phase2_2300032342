import { Route, Routes } from 'react-router-dom';
import Header from './components/Header.jsx';
import { AboutPage, DashboardPage, NotFoundPage, StudentDetailPage, StudentFormPage, StudentsPage }
  from './pages/Pages.jsx';
export default function App() {
  return (<><Header /><main className="container"><Routes>
    <Route path="/" element={<DashboardPage />} />
    <Route path="/students" element={<StudentsPage />} />
    <Route path="/students/new" element={<StudentFormPage />} />
    <Route path="/students/:id" element={<StudentDetailPage />} />
    <Route path="/students/:id/edit" element={<StudentFormPage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes></main></>);
}
