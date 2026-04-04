import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import ThreatIntelligence from './pages/ThreatIntelligence';
import AttackSimulator from './pages/AttackSimulator';
import DataViewer from './pages/DataViewer';
import Navbar from './components/Navbar';
import BreachAlert from './components/BreachAlert';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MirageProvider } from './context/MirageContext';

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(6, 20, 40, 0.95)',
            color: '#e8f4ff',
            border: '1px solid rgba(0, 240, 255, 0.2)',
            backdropFilter: 'blur(20px)',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: '#00ff88', secondary: '#000' } },
          error:   { iconTheme: { primary: '#ff2d55', secondary: '#000' } },
        }}
      />
      <BreachAlert />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Navbar />
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/threats" element={
          <ProtectedRoute>
            <Navbar />
            <ThreatIntelligence />
          </ProtectedRoute>
        } />
        <Route path="/simulate" element={
          <ProtectedRoute>
            <Navbar />
            <AttackSimulator />
          </ProtectedRoute>
        } />
        <Route path="/data" element={
          <ProtectedRoute>
            <Navbar />
            <DataViewer />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MirageProvider>
          <AppRoutes />
        </MirageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
