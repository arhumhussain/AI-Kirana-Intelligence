import { ReactNode } from "react";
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
} from "lucide-react";
import { removeToken } from "../lib/api";
import { useCurrentStaff } from "../hooks/queries";
import { ChatWidget } from "./chat-widget";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { User, Key } from "lucide-react";
import SettingsPanel from "./settings-panel";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: Package },
  { href: "/sales", label: "Sales", icon: ShoppingCart },
  { href: "/suppliers", label: "Suppliers", icon: Users },
  { href: "/alerts", label: "Alerts", icon: BellRing },
  { href: "/reports", label: "Reports", icon: FileText },
];

// Settings menu component placed here to keep file self-contained
function SettingsMenu({ collapsed = false }: { collapsed?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [initialTab, setInitialTab] = useState<"profile" | "users">("profile");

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
          className={`absolute right-0 bottom-full mb-2 overflow-hidden transition-all duration-500 w-full z-50 ${expanded ? "max-h-48" : "max-h-0"}`}
          aria-hidden={!expanded}
        >
          <div className="bg-popover border rounded-md p-2 space-y-1 shadow-md">
            <button className="flex items-center gap-3 w-full px-2 py-1 rounded hover:bg-muted/10" onClick={() => openDialogWith("profile")}>
              <User size={16} />
              <span>Edit Info</span>
            </button>

            <button className="flex items-center gap-3 w-full px-2 py-1 rounded hover:bg-muted/10" onClick={() => openDialogWith("profile")}>
              <Key size={16} />
              <span>Change Password</span>
            </button>

            <button className="flex items-center gap-3 w-full px-2 py-1 rounded hover:bg-muted/10" onClick={() => openDialogWith("users")}>
              <Users size={16} />
              <span>Manage Users</span>
            </button>
          </div>
        </div>

        <button
          onClick={() => setExpanded((v) => !v)}
          className={`flex items-center ${collapsed ? "justify-center" : "gap-3"} w-full text-left ${collapsed ? "px-2 py-2.5" : "px-3 py-2.5"} rounded-md text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors`}
          aria-expanded={expanded}
        >
          <Settings size={18} />
          {!collapsed && <span className="hidden md:inline">Settings</span>}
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
          <div className="bg-popover border border-border rounded-xl p-3 shadow-xl w-72 space-y-1">
            {/* User info header */}
            <div className="flex items-center gap-3 px-1 pb-2 border-b border-border">
              <div className="w-11 h-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-base font-bold flex-shrink-0">
                {initial}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate text-sm">{name}</div>
                <div className="text-xs text-muted-foreground truncate">{email}</div>
              </div>
            </div>

            {/* Menu items */}
            <div className="pt-1 space-y-0.5">
              <button
                id="profile-change-password-btn"
                onClick={openDialog}
                className="flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-muted/50 transition-colors"
              >
                <Key size={15} className="text-muted-foreground flex-shrink-0" />
                Change Password
              </button>
            </div>

            {/* Sign out */}
            <div className="pt-1 border-t border-border">
              <button
                id="profile-signout-btn"
                onClick={handleSignOut}
                className="flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/10 transition-colors font-medium"
              >
                <LogOut size={15} className="flex-shrink-0" />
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
  // pinned = locked open by button; hovered = temporarily expanded on hover
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const effectiveCollapsed = !pinned && !hovered;

  const handleLogout = () => {
    removeToken();
    setLocation("/login");
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground relative">

      {/* Fixed profile at top-right corner of the viewport */}
      <div className="fixed top-3 right-3 z-50">
        <ProfileMenu />
      </div>
      {/* Floating sidebar toggle — rides the right edge of the sidebar */}
      <button
        onClick={() => {
          setPinned((v) => {
            if (v) setHovered(false); // unpinning: reset hover
            return !v;
          });
        }}
        aria-label={pinned ? "Unpin sidebar" : "Pin sidebar open"}
        title={pinned ? "Unpin sidebar" : "Pin sidebar open"}
        style={{ left: effectiveCollapsed ? "calc(5rem - 16px)" : "calc(16rem - 16px)" }}
        className="fixed top-4 z-50 w-8 h-8 rounded-full bg-primary shadow-md flex items-center justify-center text-primary-foreground transition-all duration-300 hover:scale-110"
      >
        {pinned ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>

      <aside
        onMouseEnter={() => { if (!pinned) setHovered(true); }}
        onMouseLeave={() => { if (!pinned) setHovered(false); }}
        className={`${effectiveCollapsed ? "w-20" : "w-64"} flex-shrink-0 transition-all duration-300 bg-sidebar border-r border-sidebar-border flex flex-col sticky top-0 h-screen overflow-y-auto`}
      >
        <div className="px-4 py-5 flex items-center gap-3">
          {effectiveCollapsed ? (
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <span className="text-primary-foreground text-xs font-bold">AK</span>
            </div>
          ) : (
            <>
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                <span className="text-primary-foreground text-xs font-bold">AK</span>
              </div>
              <div className="flex flex-col leading-tight">
                <h1 className="text-sm font-bold text-sidebar-foreground tracking-wide">AKI Platform</h1>
                <span className="text-[10px] text-sidebar-foreground/40 tracking-widest uppercase">Intelligence</span>
              </div>
            </>
          )}
        </div>

        <nav className="flex-1 px-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || location.startsWith(item.href + "/");
            return (
              <Link key={item.href} href={item.href} data-testid={`nav-${item.label.toLowerCase()}`}>
                <span
                  className={`flex items-center w-full ${effectiveCollapsed ? "justify-center" : "gap-3"} ${effectiveCollapsed ? "px-0" : "px-3"
                    } h-10 rounded-md transition-colors ${isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    }`}
                >
                  <Icon className="flex-shrink-0" size={18} />
                  {!effectiveCollapsed && <span className="truncate">{item.label}</span>}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-sidebar-border flex flex-col gap-2">
          {/* Popover on hover showing menu options */}
          <SettingsMenu collapsed={effectiveCollapsed} />

          <button
            onClick={handleLogout}
            data-testid="button-logout"
            className={`flex items-center w-full ${effectiveCollapsed ? "justify-center" : "gap-3 px-3"} h-10 rounded-md text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors`}
          >
            <LogOut className="flex-shrink-0" size={18} />
            {!effectiveCollapsed && <span className="hidden md:inline">Sign Out</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="border-b border-muted/10">
          <div className="max-w-6xl mx-auto w-full px-8 py-3 flex justify-end"></div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </div>
      </main>

      <ChatWidget />
    </div>
  );
}

// keep named export only to avoid HMR issues
