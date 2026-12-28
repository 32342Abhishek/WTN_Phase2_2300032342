import { Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import Header from './components/Header.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AboutPage, CoursesPage, DashboardPage, HomePage, LoginPage, NotFoundPage, StudentsPage }
  from './pages/Pages.jsx';
export default function App() {
  return (<AppProvider><AuthProvider>
    <Header />
    <main className="container"><Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/students" element={<StudentsPage />} />
      <Route path="/courses" element={<CoursesPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes></main>
  </AuthProvider></AppProvider>);
}
