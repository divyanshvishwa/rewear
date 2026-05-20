import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { LayoutDashboard, Users, Shirt, Repeat, Flag, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import Navbar from './Navbar';
import { cn } from '../../lib/utils';

const links = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/listings', label: 'Listings', icon: Shirt },
  { to: '/admin/swaps', label: 'Swaps', icon: Repeat },
  { to: '/admin/reports', label: 'Reports', icon: Flag },
];

export default function AdminLayout() {
  const { user, loading } = useAuthStore();
  if (loading) return null;
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="w-full px-4 sm:px-6 lg:px-10 py-8 grid lg:grid-cols-[240px,1fr] gap-6 flex-1">
      <aside className="lg:sticky lg:top-20 self-start">
        <div className="card p-2">
          <div className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-sage-700 dark:text-sage-300">
            <ShieldAlert className="w-4 h-4" /> Admin
          </div>
          <nav className="flex flex-col gap-0.5">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to} to={to} end={end}
                className={({ isActive }) =>
                  cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
                    isActive ? 'bg-sage-100 text-sage-800 dark:bg-sage-900/40 dark:text-sage-200' :
                    'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300')
                }
              >
                <Icon className="w-4 h-4" /> {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
        <section className="min-w-0"><Outlet /></section>
      </div>
    </div>
  );
}
