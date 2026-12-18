import { useState, type ReactNode } from "react";
import {
  Activity,
  BarChart3,
  Bell,
  Bot,
  BriefcaseBusiness,
  CalendarCheck,
  Check,
  ChevronDown,
  CircleHelp,
  CreditCard,
  FileText,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  Sparkles,
  Users,
  Workflow,
  X,
  ListTodo,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

type AppLayoutProps = {
  children: ReactNode;
};

const navigation = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Customers", path: "/customers", icon: Users },
  { label: "Employees", path: "/employees", icon: BriefcaseBusiness },
  { label: "Attendance", path: "/attendance", icon: CalendarCheck },
  { label: "Task management", path: "/tasks", icon: ListTodo },
  { label: "Invoices", path: "/invoices", icon: FileText },
  { label: "Payments", path: "/payments", icon: CreditCard },
  { label: "Automation workflows", path: "/workflows", icon: Workflow },
  { label: "AI assistant", path: "/assistant", icon: Bot },
  { label: "Analytics", path: "/analytics", icon: BarChart3 },
  { label: "Reports", path: "/reports", icon: Activity },
];

const notifications = [
  {
    title: "Invoice paid",
    body: "Northstar Studio paid invoice #INV-2048.",
    time: "12 min ago",
    color: "mint",
  },
  {
    title: "New team member",
    body: "Olivia Chen joined the Product team.",
    time: "1 hour ago",
    color: "lavender",
  },
  {
    title: "Task due soon",
    body: "Q4 campaign brief is due today.",
    time: "3 hours ago",
    color: "peach",
  },
];

export function AppLayout({ children }: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const location = useLocation();

  const currentPage =
    navigation.find((item) => item.path === location.pathname)?.label ??
    (location.pathname === "/settings" ? "Settings" : "Dashboard");

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark">
            <Sparkles size={19} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-name">luma</div>
            <div className="brand-caption">BUSINESS OS</div>
          </div>
          <button
            aria-label="Close navigation"
            className="icon-button mobile-close"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">N</div>
          <div className="workspace-copy">
            <span className="workspace-overline">WORKSPACE</span>
            <span className="workspace-name">Northstar Studio</span>
          </div>
          <ChevronDown size={15} className="workspace-chevron" />
        </div>

        <div className="nav-section-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link-active" : ""}`
              }
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "Task management" && (
                <span className="nav-count">8</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="ai-promo">
            <div className="ai-promo-icon">
              <Sparkles size={16} />
            </div>
            <p>Your business, on autopilot.</p>
            <span>Let AI take care of the busywork.</span>
            <NavLink to="/assistant" onClick={() => setMobileOpen(false)}>
              Meet your AI assistant <span aria-hidden="true">↗</span>
            </NavLink>
          </div>
          <NavLink
            to="/settings"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `nav-link settings-link ${isActive ? "nav-link-active" : ""}`
            }
          >
            <Settings size={17} strokeWidth={1.8} />
            <span>Settings</span>
          </NavLink>
          <div className="profile-card">
            <div className="profile-avatar">AM</div>
            <div className="profile-copy">
              <span className="profile-name">Alex Morgan</span>
              <span className="profile-role">Workspace owner</span>
            </div>
            <button aria-label="Account options" className="icon-button profile-more">
              <MoreDots />
            </button>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button
            aria-label="Open navigation"
            className="icon-button mobile-menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-slash">/</span>
            <strong>{currentPage}</strong>
          </div>
          <label className="global-search">
            <Search size={16} />
            <input aria-label="Search" placeholder="Search anything..." />
            <kbd>⌘ K</kbd>
          </label>
          <div className="topbar-actions">
            <div className="notification-wrap">
              <button
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                className={`icon-button topbar-icon ${
                  notificationsOpen ? "topbar-icon-selected" : ""
                }`}
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <Bell size={18} strokeWidth={1.8} />
                <span className="notification-dot" />
              </button>
              {notificationsOpen && (
                <div className="notification-popover">
                  <div className="popover-heading">
                    <div>
                      <strong>Notifications</strong>
                      <span>You have 3 unread updates</span>
                    </div>
                    <button className="mark-read">
                      <Check size={13} /> Mark all read
                    </button>
                  </div>
                  {notifications.map((notification) => (
                    <div className="popover-notification" key={notification.title}>
                      <span className={`notification-avatar ${notification.color}`}>
                        <Bell size={14} />
                      </span>
                      <div>
                        <strong>{notification.title}</strong>
                        <p>{notification.body}</p>
                        <span>{notification.time}</span>
                      </div>
                    </div>
                  ))}
                  <button className="view-notifications">
                    View all notifications
                  </button>
                </div>
              )}
            </div>
            <NavLink
              to="/settings"
              aria-label="Settings"
              className="icon-button topbar-icon desktop-settings"
            >
              <Settings size={18} strokeWidth={1.8} />
            </NavLink>
            <button className="topbar-user">
              <span className="profile-avatar topbar-avatar">AM</span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

function MoreDots() {
  return (
    <span className="more-dots" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

export function ModulePage({ title }: { title: string }) {
  return (
    <section className="module-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">WORKSPACE</div>
          <h1>{title}</h1>
          <p>Manage your {title.toLowerCase()} and keep your business moving.</p>
        </div>
      </div>
      <div className="module-empty">
        <div className="empty-icon">
          {title === "Settings" ? <Settings size={23} /> : <CircleHelp size={23} />}
        </div>
        <h2>Your {title.toLowerCase()} workspace is ready</h2>
        <p>
          This area is set up for your team. Connect your business data when
          you&apos;re ready to get started.
        </p>
      </div>
    </section>
  );
}
