import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { RequireAuth } from "./components/RequireAuth";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { StartInterviewPage } from "./pages/StartInterviewPage";
import { InterviewSessionPage } from "./pages/InterviewSessionPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <DashboardPage />
            </RequireAuth>
          }
        />
        <Route
          path="/new"
          element={
            <RequireAuth>
              <StartInterviewPage />
            </RequireAuth>
          }
        />
        <Route
          path="/interview/:id"
          element={
            <RequireAuth>
              <InterviewSessionPage />
            </RequireAuth>
          }
        />
        <Route
          path="/progress"
          element={
            <RequireAuth>
              <AnalyticsPage />
            </RequireAuth>
          }
        />
      </Routes>
    </AuthProvider>
  );
}
