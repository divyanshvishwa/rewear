import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shirt, Repeat, Heart, Sparkles, ArrowRight, Eye } from 'lucide-react';
import api from '../lib/api';
import ListingCard from '../components/ListingCard';
import { ListingGridSkeleton } from '../components/skeletons';
import { useAuthStore } from '../store/authStore';
import { Avatar } from '../components/ui';

function Stat({ icon: Icon, label, value, tone = 'sage' }) {
  const tones = {
    sage: 'bg-sage-100 text-sage-700 dark:bg-sage-900/40 dark:text-sage-300',
    sand: 'bg-sand-100 text-sand-700 dark:bg-sand-900/40 dark:text-sand-300',
    rose: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
    neutral: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
  };
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl grid place-content-center ${tones[tone]}`}><Icon className="w-5 h-5" /></div>
      <div>
        <div className="text-xs text-neutral-500">{label}</div>
        <div className="text-2xl font-extrabold leading-none mt-1">{value}</div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ listings: 0, swaps: 0, completed: 0, views: 0 });
  const [recommended, setRecommended] = useState(null);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/listings/mine'),
      api.get('/swaps'),
      api.get('/listings/recommended', { _silent: true }),
      api.get('/users/me/recently-viewed', { _silent: true }),
    ]).then(([mine, swaps, recs, recents]) => {
      const totalViews = mine.data.items.reduce((sum, l) => sum + (l.views || 0), 0);
      setStats({
        listings: mine.data.items.length,
        swaps: swaps.data.items.length,
        completed: swaps.data.items.filter((s) => s.status === 'completed').length,
        views: totalViews,
      });
      setRecommended(recs.data.items);
      setRecentlyViewed(recents.data.items.map((r) => r.listing));
    });
  }, []);

  return (
    <div className="space-y-8">
      <div className="card p-6 flex items-center gap-5 bg-gradient-to-br from-sage-50 to-white dark:from-sage-900/30 dark:to-neutral-900">
        <Avatar src={user?.avatar?.url} name={user?.name} size={64} />
        <div className="flex-1">
          <h1 className="font-display text-2xl font-extrabold">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-sm text-neutral-500 mt-1">Here's what's happening in your closet.</p>
        </div>
        <Link to="/listings/new" className="btn-primary hidden md:inline-flex">List a new item <ArrowRight className="w-4 h-4" /></Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Shirt} label="Your listings" value={stats.listings} tone="sage" />
        <Stat icon={Repeat} label="Active swaps" value={stats.swaps} tone="sand" />
        <Stat icon={Sparkles} label="Completed swaps" value={stats.completed} tone="rose" />
        <Stat icon={Eye} label="Profile views" value={stats.views} tone="neutral" />
      </div>

      <section>
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="font-display text-xl font-bold">Recommended for you</h2>
            <p className="text-sm text-neutral-500">Based on your style preferences.</p>
          </div>
          <Link to="/marketplace" className="text-sm text-sage-600 hover:text-sage-700 font-medium">Browse all →</Link>
        </div>
        {!recommended ? <ListingGridSkeleton n={4} />
          : recommended.length === 0
          ? <p className="text-sm text-neutral-500">Update your preferences in your profile to get personalized picks.</p>
          : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{recommended.slice(0,4).map((l) => <ListingCard key={l._id} listing={l} />)}</div>
        }
      </section>

      {recentlyViewed.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-bold mb-4">Recently viewed</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewed.slice(0, 4).map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
        </section>
      )}
    </div>
  );
}
