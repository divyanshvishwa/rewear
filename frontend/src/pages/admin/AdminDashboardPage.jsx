import { useEffect, useState } from 'react';
import { Users, Shirt, Repeat, Flag, TrendingUp } from 'lucide-react';
import api from '../../lib/api';
import { Skeleton } from '../../components/ui';

function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl grid place-content-center ${tone}`}><Icon className="w-5 h-5"/></div>
      <div>
        <div className="text-xs text-neutral-500">{label}</div>
        <div className="text-2xl font-extrabold mt-1">{value}</div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => { api.get('/admin/stats').then((r) => setStats(r.data)); }, []);

  if (!stats) return <Skeleton className="h-40 w-full" />;

  const maxSignup = Math.max(1, ...stats.dailySignups.map((d) => d.count));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Admin overview</h1>
        <p className="text-sm text-neutral-500">Platform health at a glance.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Users} label="Users" value={stats.totalUsers} tone="bg-sage-100 text-sage-700 dark:bg-sage-900/40 dark:text-sage-300" />
        <Stat icon={Shirt} label="Listings" value={stats.totalListings} tone="bg-sand-100 text-sand-700 dark:bg-sand-900/40 dark:text-sand-300" />
        <Stat icon={Repeat} label="Swaps" value={stats.totalSwaps} tone="bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300" />
        <Stat icon={Flag} label="Open reports" value={stats.openReports} tone="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Swaps by status</h2>
          <div className="space-y-3">
            {stats.swapsByStatus.map((s) => (
              <div key={s._id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="capitalize">{s._id}</span>
                  <span className="font-semibold">{s.count}</span>
                </div>
                <div className="h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div className="h-full bg-sage-600" style={{ width: `${(s.count / stats.totalSwaps) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4"/> Daily signups (30d)</h2>
          <div className="flex items-end gap-1 h-32">
            {stats.dailySignups.map((d) => (
              <div key={d._id} className="flex-1 bg-sage-500/70 hover:bg-sage-600 rounded-t" style={{ height: `${(d.count / maxSignup) * 100}%` }} title={`${d._id}: ${d.count}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
