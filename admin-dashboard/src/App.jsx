import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Login from './components/auth/Login';
import Dashboard from './components/Dashboard';
import Users from './components/Users';
import Jobs from './components/Jobs';
import Companies from './components/Companies';
import Applications from './components/Applications';
import Sidebar, { MobileHeader } from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

const AppContent = () => {
  const location = useLocation();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const isLoginPage = location.pathname === '/login';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {!isLoginPage && isAuthenticated && (
        <>
          <Sidebar />
          <div className="md:hidden">
            <MobileHeader />
          </div>
        </>
      )}
      
      <div 
        className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${
          !isLoginPage && isAuthenticated ? 'ml-0 md:ml-64' : ''
        }`}
      >
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <div className="w-full">
                <main className="w-full p-4 md:p-6">
                  <Dashboard />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/users" element={
            <ProtectedRoute>
              <div className="w-full">
                <main className="w-full p-4 md:p-6">
                  <Users />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/jobs" element={
            <ProtectedRoute>
              <div className="w-full">
                <main className="w-full p-4 md:p-6">
                  <Jobs />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/companies" element={
            <ProtectedRoute>
              <div className="w-full">
                <main className="w-full p-4 md:p-6">
                  <Companies />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/applications" element={
            <ProtectedRoute>
              <div className="w-full">
                <main className="w-full p-4 md:p-6">
                  <Applications />
                </main>
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
