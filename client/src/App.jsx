import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { useAuth } from './hooks/useAuth';
import Toast from './components/shared/Toast';
import AppLayout from './layouts/AppLayout';
import LoginPage from './pages/LoginPage';
import WorkspacePage from './pages/WorkspacePage';
import ChannelPage from './pages/ChannelPage';
import DirectMessagePage from './pages/DirectMessagePage';
import FocusCentrePage from './pages/FocusCentrePage';
import SmartSearchPage from './pages/SmartSearchPage';
import ActivityPage from './pages/ActivityPage';
import FollowUpsPage from './pages/FollowUpsPage';
import DecisionsPage from './pages/DecisionsPage';
import SecurityCentrePage from './pages/SecurityCentrePage';
import SettingsPage from './pages/SettingsPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#F8F9FB] text-xs text-[#737D8C]">
        Loading Harbor workspace...
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#F8F9FB] text-xs text-[#737D8C]">
        Loading...
      </div>
    );
  }
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WorkspaceProvider>
          <Toast />
          <Routes>
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<WorkspacePage />} />
              <Route path="workspace/:workspaceId" element={<WorkspacePage />} />
              <Route
                path="workspace/:workspaceId/channel/:channelId"
                element={<ChannelPage />}
              />
              <Route
                path="workspace/:workspaceId/dm/:conversationId"
                element={<DirectMessagePage />}
              />
              <Route path="focus" element={<FocusCentrePage />} />
              <Route path="search" element={<SmartSearchPage />} />
              <Route path="activity" element={<ActivityPage />} />
              <Route path="follow-ups" element={<FollowUpsPage />} />
              <Route path="decisions" element={<DecisionsPage />} />
              <Route path="security" element={<SecurityCentrePage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </WorkspaceProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
