import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BellRing,
  FileText,
  LogOut,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
} from "lucide-react";
import { removeToken } from "../lib/api";
import { useCurrentStaff } from "../hooks/queries";
import { ChatWidget } from "./chat-widget";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { User, Key } from "lucide-react";
import SettingsPanel from "./settings-panel";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: Package },
  { href: "/sales", label: "Sales", icon: ShoppingCart },
  { href: "/suppliers", label: "Suppliers", icon: Users, roles: ["admin", "manager"] },
  { href: "/alerts", label: "Alerts", icon: BellRing },
  { href: "/reports", label: "Reports", icon: FileText, roles: ["admin", "manager"] },
];

// Settings menu component placed here to keep file self-contained
function SettingsMenu({ collapsed = false }: { collapsed?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [initialTab, setInitialTab] = useState<"profile" | "users">("profile");
  const { data: currentStaff } = useCurrentStaff();
  const userRole = currentStaff?.role || "staff";

  const openDialogWith = (tab: "profile" | "users") => {
    setInitialTab(tab);
    setDialogOpen(true);
    setExpanded(false);
  };

  return (
    <div className="relative">
      <div onMouseEnter={() => setExpanded(true)} onMouseLeave={() => setExpanded(false)} className="w-full relative">
        {/* Expanded panel appears above the button with a 0.5s transition */}
        <div
          className={`absolute left-0 bottom-full mb-2 overflow-hidden transition-all duration-500 w-[180px] z-50 ${expanded ? "max-h-48" : "max-h-0"}`}
          aria-hidden={!expanded}
        >
          <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800/90 rounded-2xl p-1.5 space-y-1 shadow-2xl backdrop-blur-xl">
            <button className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-primary/15 hover:text-primary dark:hover:text-white transition-all text-left" onClick={() => openDialogWith("profile")}>
              <User size={15} className="text-slate-500 dark:text-slate-400 shrink-0" />
              <span>Edit Info</span>
            </button>

            <button className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-primary/15 hover:text-primary dark:hover:text-white transition-all text-left" onClick={() => openDialogWith("profile")}>
              <Key size={15} className="text-slate-500 dark:text-slate-400 shrink-0" />
              <span>Password</span>
            </button>

            {userRole === "admin" && (
              <button className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-primary/15 hover:text-primary dark:hover:text-white transition-all text-left" onClick={() => openDialogWith("users")}>
                <Users size={15} className="text-slate-500 dark:text-slate-400 shrink-0" />
                <span>Manage Users</span>
              </button>
            )}
          </div>
        </div>

        <button
          onClick={() => setExpanded((v) => !v)}
          className={`group flex items-center ${collapsed ? "justify-center" : "gap-3"} w-full text-left ${collapsed ? "px-0" : "px-4"} h-11 rounded-xl text-slate-650 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white border-l-2 border-l-transparent hover:border-l-primary/40 transition-all duration-300 cursor-pointer`}
          aria-expanded={expanded}
        >
          <Settings className="flex-shrink-0 transition-transform duration-300 group-hover:scale-110 text-slate-400 dark:text-slate-500 group-hover:text-primary dark:group-hover:text-slate-200" size={18} />
          {!collapsed && <span className="truncate text-sm transition-transform duration-300 group-hover:translate-x-1">Settings</span>}
        </button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) setInitialTab('profile'); }}>
        <DialogContent className={`p-0 ${initialTab === 'users' ? 'max-w-[1100px] w-[95vw] h-[80vh] overflow-auto' : ''}`}>
          <SettingsPanel onClose={() => setDialogOpen(false)} initialTab={initialTab} activeOnly />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProfileMenu() {
  const { data } = useCurrentStaff();
  const [open, setOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [, setLocation] = useLocation();
  const name = data?.full_name || data?.name || data?.username || "User";
  const initial = name && name.length ? name[0].toUpperCase() : "U";
  const email = data?.email || "";

  const handleSignOut = () => {
    removeToken();
    setLocation("/login");
  };

  const openDialog = () => {
    setDialogOpen(true);
    setOpen(false);
  };

  return (
    <div className="relative">
      <div onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label={`${name} profile menu`}
          title={name}
          className="rounded-full p-0 hover:ring-2 hover:ring-primary/40 transition-all duration-200"
        >
          <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold shadow-sm">
            {initial}
          </div>
        </button>

        <div
          className={`absolute right-0 mt-2 z-50 transition-all duration-200 ${open ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 pointer-events-none translate-y-1"}`}
          aria-hidden={!open}
        >
          <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800/90 rounded-2xl p-4 shadow-2xl w-72 space-y-2 text-slate-800 dark:text-slate-200 backdrop-blur-xl">
            {/* User info header */}
            <div className="flex items-center gap-3 px-1 pb-3 border-b border-slate-100 dark:border-slate-800/50">
              <div className="w-11 h-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-base font-bold flex-shrink-0">
                {initial}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate text-sm text-slate-900 dark:text-white">{name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{email}</div>
              </div>
            </div>

            {/* Menu items */}
            <div className="pt-1">
              <button
                id="profile-change-password-btn"
                onClick={openDialog}
                className="flex items-center gap-2.5 w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-primary/15 hover:text-primary dark:hover:text-white transition-all"
              >
                <Key size={15} className="text-slate-500 dark:text-slate-400 shrink-0" />
                Change Password
              </button>
            </div>

            {/* Sign out */}
            <div className="pt-1 border-t border-slate-100 dark:border-slate-800/50">
              <button
                id="profile-signout-btn"
                onClick={handleSignOut}
                className="flex items-center gap-2.5 w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 dark:hover:bg-rose-500/15 transition-all"
              >
                <LogOut size={15} className="shrink-0" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); }}>
        <DialogContent className="p-0">
          <SettingsPanel onClose={() => setDialogOpen(false)} initialTab="profile" activeOnly />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: currentStaff } = useCurrentStaff();
  const userRole = currentStaff?.role || "staff";
  
  // Collapsed state persisted in localStorage
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("sidebar_collapsed") === "true";
    }
    return false;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("sidebar_collapsed", String(collapsed));
    }
  }, [collapsed]);

  // Theme state and toggle logic — default is always "dark"
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      return saved === "light" ? "light" : "dark";
    }
    return "dark";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
        document.body.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
        document.body.classList.remove("dark");
      }
      localStorage.setItem("theme", theme);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  };

  const handleLogout = () => {
    removeToken();
    setLocation("/login");
  };

  return (
    <div className="flex h-screen bg-background text-foreground relative overflow-hidden font-sans w-full transition-colors duration-300">
      
      {/* Decorative Radial Lights (visible in dark mode only for high contrast) */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden opacity-0 dark:opacity-100 transition-opacity duration-500">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full filter blur-[140px] animate-pulse duration-[8s]" />
        <div className="absolute -bottom-20 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full filter blur-[100px]" />
      </div>

      {/* Fixed controls at top-right corner of the viewport */}
      <div className="fixed top-3 right-4 z-50 flex items-center gap-3">
        <button
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="p-2 rounded-full border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-650 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all duration-200 cursor-pointer shadow-md flex items-center justify-center w-9 h-9"
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <ProfileMenu />
      </div>

      {/* Beautified sidebar toggle — rides the right edge of the sidebar */}
      <button
        onClick={() => setCollapsed((v) => !v)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        style={{ left: collapsed ? "calc(5rem - 14px)" : "calc(16rem - 14px)" }}
        className="fixed top-5 z-50 w-7 h-7 rounded-full border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950/90 text-slate-650 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900 shadow-md flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      <aside
        className={`${collapsed ? "w-20" : "w-64"} flex-shrink-0 transition-all duration-300 bg-slate-100/90 dark:bg-slate-950/50 border-r border-slate-200 dark:border-slate-900/60 backdrop-blur-xl flex flex-col sticky top-0 h-screen overflow-y-auto z-40`}
      >
        <div className="px-5 py-6 flex items-center gap-3 border-b border-slate-200 dark:border-slate-900/40">
          {collapsed ? (
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/20">
              <span className="text-white text-xs font-black">AK</span>
            </div>
          ) : (
            <>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/20">
                <span className="text-white text-xs font-black">AK</span>
              </div>
              <div className="flex flex-col leading-tight">
                <h1 className="text-sm font-black text-slate-900 dark:text-white tracking-wide">AKI Platform</h1>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold tracking-widest uppercase">Intelligence</span>
              </div>
            </>
          )}
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(userRole)).map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || location.startsWith(item.href + "/");
            return (
              <Link key={item.href} href={item.href} data-testid={`nav-${item.label.toLowerCase()}`}>
                <span
                  className={`group flex items-center w-full ${collapsed ? "justify-center" : "gap-3"} ${collapsed ? "px-0" : "px-4"
                    } h-11 rounded-xl transition-all duration-300 cursor-pointer ${isActive
                      ? "bg-gradient-to-r from-primary/15 to-indigo-600/15 border-l-2 border-l-primary text-primary dark:text-white font-semibold shadow-sm"
                      : "text-slate-650 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white border-l-2 border-l-transparent hover:border-l-primary/40"
                    }`}
                >
                  <Icon className={`flex-shrink-0 transition-transform duration-300 group-hover:scale-110 ${isActive ? "text-primary" : "text-slate-400 dark:text-slate-500 group-hover:text-primary dark:group-hover:text-slate-200"}`} size={18} />
                  {!collapsed && <span className="truncate text-sm transition-transform duration-300 group-hover:translate-x-1">{item.label}</span>}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-900/40 flex flex-col gap-2 bg-slate-100/30 dark:bg-slate-950/20">
          {/* Popover on hover showing menu options */}
          <SettingsMenu collapsed={collapsed} />

          <button
            onClick={handleLogout}
            data-testid="button-logout"
            className={`group flex items-center w-full ${collapsed ? "justify-center" : "gap-3 px-4"} h-11 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-destructive/10 hover:text-destructive transition-all duration-300 cursor-pointer`}
          >
            <LogOut className="flex-shrink-0 transition-transform duration-300 group-hover:scale-110" size={18} />
            {!collapsed && <span className="text-sm font-semibold transition-transform duration-300 group-hover:translate-x-1">Sign Out</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden relative bg-background w-full">
        <header className="h-16 flex items-center justify-end px-8">
          {/* Top navigation actions if any */}
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-background">
          <div className="mx-auto max-w-6xl">{children}</div>
        </div>
      </main>

      <ChatWidget />
    </div>
  );
}

// keep named export only to avoid HMR issues
