import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { AboutPage, HomePage, NotFoundPage, StudentDetailPage, StudentIndexPage, StudentsLayout }
  from './pages/Pages.jsx';
export default function App() {
  return (<Routes>
    <Route path="/" element={<Layout />}>
      <Route index element={<HomePage />} />
      <Route path="students" element={<StudentsLayout />}>
        <Route index element={<StudentIndexPage />} />
        <Route path=":id" element={<StudentDetailPage />} />
      </Route>
      <Route path="about" element={<AboutPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>);
}
