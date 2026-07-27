import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UploadDocument from './pages/UploadDocument';
import DocumentList from './pages/DocumentList';
import DocumentDetail from './pages/DocumentDetail';
import VerificationResult from './pages/VerificationResult';
import ReportView from './pages/ReportView';
import AdminDashboard from './pages/AdminDashboard';
import UserManagement from './pages/UserManagement';
import VerificationHistory from './pages/VerificationHistory';

const theme = createTheme({
  palette: {
    primary: { main: '#1a237e' },
    secondary: { main: '#1565c0' },
    background: { default: '#f5f6fa' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
  },
});

const ProtectedLayout = ({ children, roles }) => (
  <ProtectedRoute roles={roles}>
    <Layout>{children}</Layout>
  </ProtectedRoute>
);

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* User Routes */}
            <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
            <Route path="/upload" element={<ProtectedLayout><UploadDocument /></ProtectedLayout>} />
            <Route path="/documents" element={<ProtectedLayout><DocumentList /></ProtectedLayout>} />
            <Route path="/documents/:id" element={<ProtectedLayout><DocumentDetail /></ProtectedLayout>} />
            <Route path="/verification/:id" element={<ProtectedLayout><VerificationResult /></ProtectedLayout>} />
            <Route path="/reports/:id" element={<ProtectedLayout><ReportView /></ProtectedLayout>} />
            <Route path="/history" element={<ProtectedLayout><VerificationHistory /></ProtectedLayout>} />

            {/* Officer + Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedLayout roles={['admin', 'officer']}>
                  <AdminDashboard />
                </ProtectedLayout>
              }
            />

            {/* Admin Only Routes */}
            <Route
              path="/admin/users"
              element={
                <ProtectedLayout roles={['admin']}>
                  <UserManagement />
                </ProtectedLayout>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
