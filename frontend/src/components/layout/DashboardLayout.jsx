import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Shirt, Repeat, MessagesSquare, User, Heart, Bell, Settings } from 'lucide-react';
import Navbar from './Navbar';
import { cn } from '../../lib/utils';

const links = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/my-listings', label: 'My listings', icon: Shirt },
  { to: '/swaps', label: 'Swaps', icon: Repeat },
  { to: '/chat', label: 'Messages', icon: MessagesSquare },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function DashboardLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="w-full px-4 sm:px-6 lg:px-10 py-8 grid lg:grid-cols-[240px,1fr] gap-6 flex-1">
      <aside className="lg:sticky lg:top-20 self-start">
        <div className="card p-2">
          <nav className="flex flex-col gap-0.5">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition',
                    isActive
                      ? 'bg-sage-100 text-sage-800 dark:bg-sage-900/40 dark:text-sage-200'
                      : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                  )
                }
              >
                <Icon className="w-4 h-4" /> {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
        <section className="min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
