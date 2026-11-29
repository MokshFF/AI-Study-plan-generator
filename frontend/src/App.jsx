import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import AppLayout from "./layouts/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import CreatePlanPage from "./pages/CreatePlanPage";
import CalendarPage from "./pages/CalendarPage";
import FocusModePage from "./pages/FocusModePage";

function PageRouter() {
  const { currentPage } = useApp();

  switch (currentPage) {
    case "dashboard":
      return <DashboardPage />;
    case "create-plan":
      return <CreatePlanPage />;
    case "calendar":
      return <CalendarPage />;
    case "focus":
      return <FocusModePage />;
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
