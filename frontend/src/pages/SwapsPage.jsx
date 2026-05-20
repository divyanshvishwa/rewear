import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Repeat, ArrowRight, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { Avatar, Badge, Button, EmptyState } from '../components/ui';
import { titleize, timeAgo } from '../lib/utils';
import { useAuthStore } from '../store/authStore';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'sent', label: 'Sent' },
  { key: 'received', label: 'Received' },
];

const STATUS_TONE = {
  pending: 'amber', accepted: 'sage', completed: 'sage', rejected: 'rose', cancelled: 'neutral',
};

export default function SwapsPage() {
  const [tab, setTab] = useState('all');
  const [status, setStatus] = useState('');
  const [items, setItems] = useState(null);
  const { user } = useAuthStore();

  const load = () => {
    setItems(null);
    api.get('/swaps', { params: { role: tab, status: status || undefined } })
      .then((r) => setItems(r.data.items));
  };
  useEffect(() => { load(); }, [tab, status]);

  const act = async (id, action) => {
    try {
      await api.patch(`/swaps/${id}/status`, { action });
      toast.success(`Swap ${action}ed`);
      load();
    } catch {}
  };

  return (
    <div>
      <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Swap history</h1>
          <p className="text-sm text-neutral-500">All your exchanges in one place.</p>
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-40">
          <option value="">All statuses</option>
          {['pending','accepted','rejected','cancelled','completed'].map((s) => <option key={s} value={s}>{titleize(s)}</option>)}
        </select>
      </div>

      <div className="card p-1.5 inline-flex mb-6">
        {TABS.map((t) => (
          <button
            key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${tab === t.key ? 'bg-sage-600 text-white' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'}`}
          >{t.label}</button>
        ))}
      </div>

      {items?.length === 0 && (
        <EmptyState icon={Repeat} title="No swaps yet" description="Browse the marketplace to start your first swap." action={<Link to="/marketplace" className="btn-primary">Browse</Link>} />
      )}

      <div className="space-y-3">
        {items?.map((s) => {
          const isReceiver = s.receiver._id === user?._id;
          const isSender = s.sender._id === user?._id;
          return (
            <div key={s._id} className="card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <Badge tone={STATUS_TONE[s.status]}>{titleize(s.status)}</Badge>
                  <span>{timeAgo(s.createdAt)}</span>
                </div>
                <Link to={`/swaps/${s._id}`} className="text-sm text-sage-600 hover:text-sage-700 font-medium">Details →</Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr,auto,1fr] items-center gap-4">
                <ItemMini listing={s.offeredItem} role={isSender ? 'You offer' : `${s.sender.name} offers`} />
                <div className="grid place-content-center">
                  <Repeat className="w-5 h-5 text-sage-600" />
                </div>
                <ItemMini listing={s.requestedItem} role={isReceiver ? 'For yours' : `For ${s.receiver.name}'s`} />
              </div>

              {s.note && <p className="mt-3 text-sm text-neutral-500 italic">“{s.note}”</p>}

              <div className="flex flex-wrap gap-2 mt-4">
                {s.status === 'pending' && isReceiver && (
                  <>
                    <Button onClick={() => act(s._id, 'accept')}>Accept</Button>
                    <Button variant="outline" onClick={() => act(s._id, 'reject')}>Reject</Button>
                  </>
                )}
                {s.status === 'pending' && isSender && (
                  <Button variant="outline" onClick={() => act(s._id, 'cancel')}>Cancel</Button>
                )}
                {s.status === 'accepted' && (
                  <Button onClick={() => act(s._id, 'complete')}>
                    Mark complete
                  </Button>
                )}
                <Link to={`/chat?with=${(isSender ? s.receiver._id : s.sender._id)}`} className="btn-ghost">
                  <MessageCircle className="w-4 h-4" /> Chat
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ItemMini({ listing, role }) {
  if (!listing) return <div className="text-xs text-neutral-400">Item removed</div>;
  return (
    <Link to={`/listings/${listing._id}`} className="flex items-center gap-3 min-w-0">
      <img src={listing.images?.[0]?.url} alt="" className="w-14 h-14 rounded-lg object-cover" />
      <div className="min-w-0">
        <div className="text-xs text-neutral-500">{role}</div>
        <div className="font-medium text-sm truncate">{listing.title}</div>
        {!!listing.swapValue && <div className="text-xs text-sage-600">≈ ₹{listing.swapValue}</div>}
      </div>
    </Link>
  );
}
