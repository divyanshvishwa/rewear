import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Shirt } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { Avatar, Badge, Button, EmptyState } from '../components/ui';
import { titleize } from '../lib/utils';

export default function MyListingsPage() {
  const [items, setItems] = useState(null);

  const load = () => api.get('/listings/mine').then((r) => setItems(r.data.items));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm('Delete this listing?')) return;
    await api.delete(`/listings/${id}`);
    toast.success('Listing deleted');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold">My listings</h1>
          <p className="text-sm text-neutral-500">{items === null ? 'Loading…' : `${items.length} item${items.length !== 1 ? 's' : ''}`}</p>
        </div>
        <Link to="/listings/new" className="btn-primary"><Plus className="w-4 h-4" /> New listing</Link>
      </div>

      {items?.length === 0 && (
        <EmptyState
          icon={Shirt}
          title="You haven't listed anything yet"
          description="Upload your first item to start swapping."
          action={<Link to="/listings/new" className="btn-primary">Create your first listing</Link>}
        />
      )}

      {items && items.length > 0 && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 dark:bg-neutral-900/50 text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3 hidden sm:table-cell">Category</th>
                <th className="px-4 py-3 hidden md:table-cell">Value</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {items.map((l) => (
                <tr key={l._id}>
                  <td className="px-4 py-3">
                    <Link to={`/listings/${l._id}`} className="flex items-center gap-3 min-w-0">
                      <img src={l.images[0]?.url} alt="" className="w-12 h-12 rounded-lg object-cover" />
                      <div className="min-w-0">
                        <div className="font-medium truncate">{l.title}</div>
                        <div className="text-xs text-neutral-500">Size {l.size} · {titleize(l.condition)}</div>
                      </div>
                    </Link>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">{titleize(l.category)}</td>
                  <td className="px-4 py-3 hidden md:table-cell">{l.swapValue ? `₹${l.swapValue}` : '—'}</td>
                  <td className="px-4 py-3">
                    <Badge tone={l.status === 'available' ? 'sage' : l.status === 'pending' ? 'amber' : 'neutral'}>
                      {titleize(l.status)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/listings/${l._id}/edit`} className="btn-ghost inline-flex !p-2" title="Edit"><Edit className="w-4 h-4" /></Link>
                    <button onClick={() => remove(l._id)} className="btn-ghost inline-flex !p-2 !text-red-600" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
