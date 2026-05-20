import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { Badge, Button } from '../../components/ui';
import { titleize, timeAgo } from '../../lib/utils';

export default function AdminReportsPage() {
  const [items, setItems] = useState([]);

  const load = () => api.get('/admin/reports').then((r) => setItems(r.data.items));
  useEffect(() => { load(); }, []);

  const update = async (id, status) => {
    await api.patch(`/admin/reports/${id}`, { status });
    toast.success('Report updated');
    load();
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold mb-6">Reports</h1>
      <div className="space-y-3">
        {items.length === 0 && <p className="text-sm text-neutral-500">No reports.</p>}
        {items.map((r) => (
          <div key={r._id} className="card p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-xs text-neutral-500">
                <Badge tone={r.status === 'open' ? 'amber' : r.status === 'resolved' ? 'sage' : 'neutral'}>{titleize(r.status)}</Badge>
                <Badge tone="neutral">{titleize(r.targetType)}</Badge>
                <span>{timeAgo(r.createdAt)}</span>
              </div>
            </div>
            <div className="text-sm mb-1"><strong>{r.reporter?.name}</strong> reported: <em>{r.reason}</em></div>
            {r.description && <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1">{r.description}</p>}
            <div className="flex gap-2 mt-3">
              {r.status !== 'resolved' && <Button size="sm" onClick={() => update(r._id, 'resolved')}>Mark resolved</Button>}
              {r.status !== 'dismissed' && <Button size="sm" variant="outline" onClick={() => update(r._id, 'dismissed')}>Dismiss</Button>}
              {r.status !== 'open' && <Button size="sm" variant="ghost" onClick={() => update(r._id, 'open')}>Reopen</Button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
