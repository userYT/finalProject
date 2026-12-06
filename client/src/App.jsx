import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import './App.css';

function AuthLoading() {
  return <div className="auth-loading" role="status">Checking your session…</div>;
}

// Private pages: only for signed-in users. Others are sent to the sign-in page.
function ProtectedRoute({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <AuthLoading />;
  return user ? children : <Navigate to="/" replace />;
}

// Sign-in page: signed-in users go straight to their board.
function PublicRoute({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <AuthLoading />;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
