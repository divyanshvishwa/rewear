import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { Badge } from '../../components/ui';
import { titleize, timeAgo } from '../../lib/utils';

export default function AdminSwapsPage() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/admin/swaps').then((r) => setItems(r.data.items)); }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold mb-6">All swaps</h1>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 dark:bg-neutral-900/50 text-xs uppercase tracking-wide text-left text-neutral-500">
            <tr>
              <th className="px-4 py-3">Sender → Receiver</th>
              <th className="px-4 py-3 hidden md:table-cell">Items</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 hidden sm:table-cell">When</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {items.map((s) => (
              <tr key={s._id}>
                <td className="px-4 py-3">{s.sender?.name} → {s.receiver?.name}</td>
                <td className="px-4 py-3 hidden md:table-cell">{s.offeredItem?.title} ↔ {s.requestedItem?.title}</td>
                <td className="px-4 py-3">
                  <Badge tone={s.status === 'pending' ? 'amber' : s.status === 'completed' || s.status === 'accepted' ? 'sage' : 'rose'}>{titleize(s.status)}</Badge>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell text-neutral-500">{timeAgo(s.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/swaps/${s._id}`} className="text-sage-600 hover:text-sage-700 text-sm font-medium">View →</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
