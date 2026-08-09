import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { api, getToken, setSession } from "./api.js";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Setup from "./pages/Setup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Leads from "./pages/Leads.jsx";
import LeadDetail from "./pages/LeadDetail.jsx";
import FollowUps from "./pages/FollowUps.jsx";
import Clients from "./pages/Clients.jsx";
import ClientDetail from "./pages/ClientDetail.jsx";
import Projects from "./pages/Projects.jsx";
import Settings from "./pages/Settings.jsx";

function Protected({ children }) {
  if (!getToken()) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const [setupDone, setSetupDone] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/health");
        const { users } = await fetch("/api/auth/setup-status").then((r) => r.json());
        setSetupDone(users > 0);
        if (getToken()) {
          const { user } = await api.get("/auth/me");
          setSession(getToken(), user);
        }
      } catch {
        setSetupDone(null);
      }
    })();
  }, []);

  if (setupDone === null) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">
        Loading…
      </div>
    );
  }

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route
          path="/setup"
          element={setupDone ? <Navigate to="/login" replace /> : <Setup />}
        />
        <Route
          path="/login"
          element={setupDone ? <Login /> : <Navigate to="/setup" replace />}
        />
        <Route
          path="/"
          element={
            <Protected>
              <Layout>
                <Dashboard />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/leads"
          element={
            <Protected>
              <Layout>
                <Leads />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/leads/:id"
          element={
            <Protected>
              <Layout>
                <LeadDetail />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/followups"
          element={
            <Protected>
              <Layout>
                <FollowUps />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/clients"
          element={
            <Protected>
              <Layout>
                <Clients />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/clients/:id"
          element={
            <Protected>
              <Layout>
                <ClientDetail />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/projects"
          element={
            <Protected>
              <Layout>
                <Projects />
              </Layout>
            </Protected>
          }
        />
        <Route
          path="/settings"
          element={
            <Protected>
              <Layout>
                <Settings />
              </Layout>
            </Protected>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
