import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import AppLayout from "./layouts/AppLayout";
import OverviewPage from "./pages/OverviewPage";
import DashboardPage from "./pages/DashboardPage";
import CreatePlanPage from "./pages/CreatePlanPage";
import CalendarPage from "./pages/CalendarPage";
import PlansPage from "./pages/PlansPage";
import ProgressPage from "./pages/ProgressPage";
import AboutPage from "./pages/AboutPage";
import FocusModePage from "./pages/FocusModePage";

function PageRouter() {
  const { currentPage } = useApp();

  switch (currentPage) {
    case "overview":
      return <OverviewPage />;
    case "dashboard":
      return <DashboardPage />;
    case "create-plan":
      return <CreatePlanPage />;
    case "calendar":
      return <CalendarPage />;
    case "plans":
      return <PlansPage />;
    case "progress":
      return <ProgressPage />;
    case "about":
      return <AboutPage />;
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
