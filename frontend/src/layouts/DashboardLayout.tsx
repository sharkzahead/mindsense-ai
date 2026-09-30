import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardCheck,
  MessageCircle,
  BookOpen,
  User,
  LogOut,
  Smile,
  History,
} from "lucide-react";

const DashboardLayout = () => {
  const navigate = useNavigate();

  const links = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Assessments",
      path: "/questionnaires",
      icon: ClipboardCheck,
    },
    {
      name: "AI Chat",
      path: "/chat",
      icon: MessageCircle,
    },
    {
      name: "Journal",
      path: "/journal",
      icon: BookOpen,
    },
    {
      name: "Emotion",
      path: "/emotion",
      icon: Smile,
    },
    {
      name: "Profile",
      path: "/profile",
      icon: User,
    },
    {
      name: "Emotion History",
      path: "/emotion-history",
      icon: History,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-white/10 bg-slate-900/95 p-5 lg:block">
        {/* Logo */}
        <div className="mb-10">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="text-left"
          >
            <h1 className="text-2xl font-bold">
              MindSense{" "}
              <span className="text-indigo-400">AI</span>
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              Wellness Assistant
            </p>
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition",
                    isActive
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                      : "text-slate-400 hover:bg-white/5 hover:text-white",
                  ].join(" ")
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="absolute bottom-6 left-5 flex w-[calc(100%-40px)] items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-slate-900/95 px-4 py-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="text-xl font-bold"
        >
          MindSense{" "}
          <span className="text-indigo-400">AI</span>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          aria-label="Logout"
          title="Logout"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>

      {/* Main content */}
      <main className="min-h-screen lg:ml-64">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;