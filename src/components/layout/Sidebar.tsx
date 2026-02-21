import { useAuth } from '@/contexts/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Truck, Users, Route, Wrench, Fuel, BarChart3, LogOut } from 'lucide-react';
import { UserRole } from '@/types/fleet';

const navItems: { path: string; label: string; icon: typeof LayoutDashboard; roles: UserRole[] }[] = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'] },
  { path: '/vehicles', label: 'Vehicles', icon: Truck, roles: ['Fleet Manager', 'Dispatcher', 'Safety Officer'] },
  { path: '/drivers', label: 'Drivers', icon: Users, roles: ['Fleet Manager', 'Dispatcher', 'Safety Officer'] },
  { path: '/trips', label: 'Trips', icon: Route, roles: ['Fleet Manager', 'Dispatcher'] },
  { path: '/maintenance', label: 'Maintenance', icon: Wrench, roles: ['Fleet Manager', 'Safety Officer'] },
  { path: '/fuel', label: 'Fuel & Expenses', icon: Fuel, roles: ['Fleet Manager', 'Financial Analyst'] },
  { path: '/analytics', label: 'Analytics', icon: BarChart3, roles: ['Fleet Manager', 'Financial Analyst'] },
];

export const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const filtered = navItems.filter(item => user && item.roles.includes(user.role));

  return (
    <div className="flex flex-col h-full w-64 bg-sidebar border-r border-sidebar-border">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-primary tracking-tight">FleetFlow</h1>
        <p className="text-xs text-sidebar-foreground mt-1 opacity-60">Fleet Management System</p>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {filtered.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                isActive
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-3 px-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-semibold">
            {(user?.name?.charAt(0) || "U").toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.role || ""}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent w-full transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
};
