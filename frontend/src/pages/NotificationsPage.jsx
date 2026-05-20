import { useEffect } from 'react';
import { Bell, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotificationStore } from '../store/notificationStore';
import { Button, EmptyState } from '../components/ui';
import { timeAgo } from '../lib/utils';

export default function NotificationsPage() {
  const { items, unread, fetch, markRead, markAllRead } = useNotificationStore();

  useEffect(() => { fetch(); }, [fetch]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Notifications</h1>
          <p className="text-sm text-neutral-500">{unread} unread</p>
        </div>
        {unread > 0 && <Button variant="outline" onClick={markAllRead}><Check className="w-4 h-4"/> Mark all read</Button>}
      </div>

      {items.length === 0 && (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up." />
      )}

      <div className="space-y-2">
        {items.map((n) => (
          <Link
            key={n._id} to={n.link || '#'}
            onClick={() => !n.read && markRead(n._id)}
            className={`flex items-start gap-3 card p-4 hover:shadow-md transition ${!n.read ? 'bg-sage-50/40 dark:bg-sage-900/10' : ''}`}
          >
            <div className={`w-2.5 h-2.5 rounded-full mt-2 ${!n.read ? 'bg-sage-600' : 'bg-neutral-300'}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm">{n.message}</p>
              <p className="text-xs text-neutral-500 mt-0.5">{timeAgo(n.createdAt)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
