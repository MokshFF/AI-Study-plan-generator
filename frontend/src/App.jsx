import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import AppLayout from "./layouts/AppLayout";
import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/DashboardPage";
import CreatePlanPage from "./pages/CreatePlanPage";
import CalendarPage from "./pages/CalendarPage";
import TasksSubjectsPage from "./pages/TasksSubjectsPage";
import FocusModePage from "./pages/FocusModePage";
import AnalyticsPage from "./pages/AnalyticsPage";

function PageRouter() {
  const { currentPage } = useApp();

  switch (currentPage) {
    case "landing":
      return <LandingPage />;
    case "dashboard":
      return <DashboardPage />;
    case "create-plan":
      return <CreatePlanPage />;
    case "calendar":
      return <CalendarPage />;
    case "tasks":
      return <TasksSubjectsPage />;
    case "focus":
      return <FocusModePage />;
    case "analytics":
      return <AnalyticsPage />;
    default:
      return <DashboardPage />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppLayout>
        <PageRouter />
      </AppLayout>
    </AppProvider>
  );
}
