import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { Badge, Button } from '../../components/ui';
import { titleize, timeAgo } from '../../lib/utils';

export default function AdminListingsPage() {
  const [items, setItems] = useState([]);

  const load = () => api.get('/admin/listings').then((r) => setItems(r.data.items));
  useEffect(() => { load(); }, []);

  const moderate = async (id, action) => {
    await api.patch(`/admin/listings/${id}/moderate`, { action });
    toast.success(`Listing ${action}d`);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold mb-6">Listings moderation</h1>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 dark:bg-neutral-900/50 text-xs uppercase tracking-wide text-left text-neutral-500">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3 hidden md:table-cell">Owner</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 hidden sm:table-cell">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {items.map((l) => (
              <tr key={l._id}>
                <td className="px-4 py-3">
                  <Link to={`/listings/${l._id}`} className="flex items-center gap-3">
                    <img src={l.images[0]?.url} className="w-10 h-10 rounded-lg object-cover" alt="" />
                    <div>
                      <div className="font-medium">{l.title}</div>
                      <div className="text-xs text-neutral-500">{titleize(l.category)}</div>
                    </div>
                  </Link>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">{l.owner?.name}</td>
                <td className="px-4 py-3">
                  <Badge tone={l.status === 'available' ? 'sage' : l.status === 'removed' ? 'rose' : 'amber'}>{titleize(l.status)}</Badge>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell text-neutral-500">{timeAgo(l.createdAt)}</td>
                <td className="px-4 py-3 text-right space-x-1">
                  {l.status !== 'available' && <Button variant="outline" size="sm" onClick={() => moderate(l._id, 'approve')}>Approve</Button>}
                  {l.status !== 'removed' && <Button variant="ghost" size="sm" className="!text-red-600" onClick={() => moderate(l._id, 'remove')}>Remove</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
