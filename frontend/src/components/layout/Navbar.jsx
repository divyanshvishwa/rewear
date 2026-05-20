import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Bell, Heart, Plus, User, LogOut, Moon, Sun, Menu, X, Shirt } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useThemeStore } from '../../store/themeStore';
import { Avatar, Button } from '../ui';
import { cn } from '../../lib/utils';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const { unread } = useNotificationStore();
  const { toggle } = useThemeStore();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();

  const submitSearch = (e) => {
    e.preventDefault();
    if (q.trim()) nav(`/marketplace?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 glass border-b border-neutral-200/60 dark:border-neutral-800">
      <div className="container-page flex items-center gap-3 h-16">
        <Link to="/" className="flex items-center gap-2 font-display font-extrabold text-lg">
          <span className="w-9 h-9 rounded-xl bg-sage-600 text-white grid place-content-center">
            <Shirt className="w-5 h-5" />
          </span>
          <span className="hidden sm:block">ReWear</span>
        </Link>

        <form onSubmit={submitSearch} className="flex-1 max-w-xl hidden md:flex">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search brands, styles, sizes…"
              className="input pl-9"
            />
          </div>
        </form>

        <nav className="ml-auto hidden md:flex items-center gap-1">
          <NavLink to="/marketplace" className={({isActive}) => cn('btn-ghost', isActive && 'bg-neutral-100 dark:bg-neutral-800')}>Marketplace</NavLink>
          {user && (
            <>
              <NavLink to="/dashboard" className={({isActive}) => cn('btn-ghost', isActive && 'bg-neutral-100 dark:bg-neutral-800')}>Dashboard</NavLink>
              <Link to="/listings/new" className="btn-primary">
                <Plus className="w-4 h-4" /> List item
              </Link>
              <Link to="/wishlist" className="btn-ghost" title="Wishlist">
                <Heart className="w-5 h-5" />
              </Link>
              <Link to="/notifications" className="btn-ghost relative" title="Notifications">
                <Bell className="w-5 h-5" />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 text-[10px] rounded-full bg-rose-500 text-white grid place-content-center">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </Link>
              <button onClick={toggle} className="btn-ghost" title="Toggle theme">
                <Sun className="w-5 h-5 hidden dark:block" />
                <Moon className="w-5 h-5 block dark:hidden" />
              </button>
              <div className="relative">
                <button onClick={() => setMenuOpen((o) => !o)} className="ml-1">
                  <Avatar src={user.avatar?.url} name={user.name} size={36} />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 card p-2" onMouseLeave={() => setMenuOpen(false)}>
                    <div className="px-3 py-2 border-b border-neutral-200 dark:border-neutral-800">
                      <div className="text-sm font-semibold">{user.name}</div>
                      <div className="text-xs text-neutral-500 truncate">{user.email}</div>
                    </div>
                    <Link to="/profile" className="block px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-sm">My profile</Link>
                    <Link to="/my-listings" className="block px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-sm">My listings</Link>
                    <Link to="/swaps" className="block px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-sm">Swap history</Link>
                    <Link to="/chat" className="block px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-sm">Messages</Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="block px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-sm">Admin panel</Link>
                    )}
                    <button onClick={() => { logout(); nav('/'); }} className="w-full text-left px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg text-sm text-red-600 flex items-center gap-2">
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
          {!user && (
            <>
              <button onClick={toggle} className="btn-ghost" title="Toggle theme">
                <Sun className="w-5 h-5 hidden dark:block" />
                <Moon className="w-5 h-5 block dark:hidden" />
              </button>
              <Link to="/login" className="btn-ghost">Sign in</Link>
              <Link to="/register" className="btn-primary">Get started</Link>
            </>
          )}
        </nav>

        <button className="md:hidden ml-auto btn-ghost" onClick={() => setOpen((o) => !o)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-neutral-200 dark:border-neutral-800 p-4 space-y-2">
          <form onSubmit={submitSearch}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="input" />
          </form>
          <Link to="/marketplace" className="btn-ghost w-full justify-start">Marketplace</Link>
          {user ? (
            <>
              <Link to="/dashboard" className="btn-ghost w-full justify-start">Dashboard</Link>
              <Link to="/listings/new" className="btn-primary w-full justify-start"><Plus className="w-4 h-4"/>List item</Link>
              <Link to="/notifications" className="btn-ghost w-full justify-start">Notifications {unread > 0 && <span className="badge-rose ml-2">{unread}</span>}</Link>
              <Link to="/chat" className="btn-ghost w-full justify-start">Messages</Link>
              <Link to="/profile" className="btn-ghost w-full justify-start">Profile</Link>
              {user.role === 'admin' && <Link to="/admin" className="btn-ghost w-full justify-start">Admin</Link>}
              <Button variant="danger" className="w-full" onClick={() => { logout(); nav('/'); }}>Sign out</Button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline w-full justify-center">Sign in</Link>
              <Link to="/register" className="btn-primary w-full justify-center">Get started</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
