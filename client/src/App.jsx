import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import StudentLogin from './pages/StudentLogin';
import StudentIdLogin from './pages/StudentIdLogin';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import StudentResultDashboard from './pages/StudentResultDashboard';
import ManageStudents from './pages/ManageStudents';
import ManageTeachers from './pages/ManageTeachers';
import ManageResults from './pages/ManageResults';
import ViewResult from './pages/ViewResult';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/student-login" element={<StudentLogin />} />
            <Route path="/student-id-login" element={<StudentIdLogin />} />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/students" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <ManageStudents />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/teachers" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <ManageTeachers />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/results" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <ManageResults />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/results/:studentId" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <ViewResult />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/teacher" 
              element={
                <ProtectedRoute requiredRole="teacher">
                  <TeacherDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/student" 
              element={
               
                  <StudentDashboard />
               
              } 
            />
            <Route 
              path="/student-dashboard" 
              element={     
                  <StudentResultDashboard />  
              } 
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;