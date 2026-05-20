import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Repeat } from 'lucide-react';
import api from '../lib/api';
import { Badge, Button, Avatar, Skeleton } from '../components/ui';
import { titleize, timeAgo } from '../lib/utils';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function SwapDetailPage() {
  const { id } = useParams();
  const [swap, setSwap] = useState(null);
  const { user } = useAuthStore();

  const load = () => api.get(`/swaps/${id}`).then((r) => setSwap(r.data.swap));
  useEffect(() => { load(); }, [id]);

  const act = async (action) => {
    try {
      await api.patch(`/swaps/${id}/status`, { action });
      toast.success(`Swap ${action}ed`);
      load();
    } catch {}
  };

  if (!swap) return <div className="container-page py-8"><Skeleton className="h-40 w-full" /></div>;

  const isSender = swap.sender._id === user?._id;
  const isReceiver = swap.receiver._id === user?._id;

  return (
    <div className="container-page py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Swap details</h1>
          <p className="text-sm text-neutral-500">Created {timeAgo(swap.createdAt)}</p>
        </div>
        <Badge tone={swap.status === 'pending' ? 'amber' : swap.status === 'completed' || swap.status === 'accepted' ? 'sage' : 'rose'}>
          {titleize(swap.status)}
        </Badge>
      </div>

      <div className="grid md:grid-cols-[1fr,auto,1fr] gap-5 items-center card p-6">
        <Side label={isSender ? 'You offer' : `${swap.sender.name} offers`} user={swap.sender} listing={swap.offeredItem} />
        <Repeat className="w-6 h-6 text-sage-600 mx-auto" />
        <Side label={isReceiver ? 'In exchange for yours' : `For ${swap.receiver.name}'s`} user={swap.receiver} listing={swap.requestedItem} reverse />
      </div>

      {swap.note && <p className="mt-4 text-sm italic text-neutral-500">“{swap.note}”</p>}

      <div className="card p-5 mt-6">
        <h3 className="font-semibold mb-2">Value comparison</h3>
        <p className="text-sm text-neutral-500">
          Offered: <strong>₹{swap.offeredItem?.swapValue || 0}</strong>{' '}·{' '}
          Requested: <strong>₹{swap.requestedItem?.swapValue || 0}</strong>{' '}·{' '}
          Difference: <strong>₹{Math.abs(swap.valueDifference)}</strong>
        </p>
        {swap.valueDifference !== 0 && (
          <p className="text-xs text-amber-700 dark:text-amber-300 mt-2">
            {swap.valueDifference > 0
              ? 'Receiver’s item is more valuable. Consider adding extras.'
              : 'Sender’s item is more valuable. Receiver should add extras.'}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-6">
        {swap.status === 'pending' && isReceiver && (
          <>
            <Button onClick={() => act('accept')}>Accept swap</Button>
            <Button variant="outline" onClick={() => act('reject')}>Reject</Button>
          </>
        )}
        {swap.status === 'pending' && isSender && (
          <Button variant="outline" onClick={() => act('cancel')}>Cancel request</Button>
        )}
        {swap.status === 'accepted' && (
          <Button onClick={() => act('complete')}>
            Mark as completed
          </Button>
        )}
        <Link to={`/chat?with=${(isSender ? swap.receiver._id : swap.sender._id)}`} className="btn-ghost">Open chat</Link>
      </div>
    </div>
  );
}

function Side({ label, user, listing, reverse }) {
  return (
    <Link to={`/listings/${listing?._id}`} className={`block ${reverse ? 'text-right' : ''}`}>
      <p className="text-xs text-neutral-500 mb-2">{label}</p>
      <div className={`flex items-center gap-3 ${reverse ? 'flex-row-reverse' : ''}`}>
        <img src={listing?.images?.[0]?.url} alt="" className="w-20 h-20 rounded-xl object-cover" />
        <div className={reverse ? 'text-right' : ''}>
          <div className="font-semibold">{listing?.title}</div>
          <div className="text-xs text-neutral-500">Size {listing?.size}</div>
          {!!listing?.swapValue && <div className="text-sm text-sage-600 mt-1">≈ ₹{listing.swapValue}</div>}
          <div className={`flex items-center gap-1.5 mt-2 ${reverse ? 'justify-end' : ''} text-xs`}>
            <Avatar src={user.avatar?.url} name={user.name} size={20} />
            <span>{user.name}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
