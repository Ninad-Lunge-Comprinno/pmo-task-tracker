import React from "react";
import { createRoot } from "react-dom/client";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { Layout } from "./components/Layout.jsx";
import { AdminProjects } from "./pages/AdminProjects.jsx";
import { AdminTeam } from "./pages/AdminTeam.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { Login } from "./pages/Login.jsx";
import { SlackCenter } from "./pages/SlackCenter.jsx";
import "./styles/app.css";

const ProtectedRoute = ({ children }) => {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
};

const App = () => (
  <AuthProvider>
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="team" element={<AdminTeam />} />
          <Route path="slack" element={<SlackCenter />} />
        </Route>
      </Routes>
    </Router>
  </AuthProvider>
);

createRoot(document.getElementById("root")).render(<App />);
