import React from "react";
import {
  LayoutDashboard,
  PlusCircle,
  Calendar,
  FolderKanban,
  TrendingUp,
  Info,
  Sparkles,
  Sun,
  Moon,
  Layers,
  Home,
  X
} from "lucide-react";

export default function Sidebar({
  currentView,
  onNavigate,
  activePlan,
  isDarkMode,
  onToggleDarkMode,
  isOpen = false,
  onClose,
}) {
  const menuItems = [
    { id: "landing", label: "Overview", icon: Home },
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "create-plan", label: "Create Plan", icon: PlusCircle, badge: "FAST" },
    { id: "timetable", label: "Timetable", icon: Calendar },
    { id: "my-plans", label: "My Study Plans", icon: FolderKanban },
    { id: "progress", label: "Progress Tracker", icon: TrendingUp },
    { id: "about", label: "About Project", icon: Info },
  ];

  const handleNav = (id) => {
    onNavigate(id);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 lg:w-64 lg:static flex-shrink-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-r border-slate-200/80 dark:border-slate-800 flex flex-col justify-between h-[100dvh] lg:sticky lg:top-0 transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="overflow-y-auto">
          {/* Brand Header */}
          <div className="p-4 sm:p-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  PrepFlow <span className="text-gradient">AI</span>
                </span>
                <span className="text-[11px] font-semibold text-slate-400 block tracking-wider uppercase">
                  Smart Study Architect
                </span>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1 mt-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 lg:py-2.5 rounded-xl text-sm lg:text-xs font-semibold transition group ${
                    isActive
                      ? "bg-indigo-50/90 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition ${
                        isActive
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Active Plan Card & Dark Mode */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Layers className="w-3 h-3 text-indigo-500" /> ACTIVE PLAN
            </div>
            <div className="text-xs font-bold text-slate-800 dark:text-white mt-1 truncate flex items-center gap-1.5">
              {activePlan ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0 animate-pulse" />
                  <span className="truncate">{activePlan.title}</span>
                </>
              ) : (
                <span className="text-slate-400 font-medium">No Active Plan</span>
              )}
            </div>
          </div>

          <button
            onClick={onToggleDarkMode}
            className="w-full flex items-center justify-between px-3 py-2.5 lg:py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
          >
            <span className="flex items-center gap-2">
              {isDarkMode ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
              {isDarkMode ? "Dark Theme" : "Light Theme"}
            </span>
            <span className="text-[10px] text-slate-400">Toggle</span>
          </button>
        </div>
      </aside>
    </>
  );
}
