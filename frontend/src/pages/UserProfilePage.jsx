import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Star, MessageCircle } from 'lucide-react';
import api from '../lib/api';
import { Avatar, Button, Skeleton } from '../components/ui';
import ListingCard from '../components/ListingCard';
import { useAuthStore } from '../store/authStore';

export default function UserProfilePage() {
  const { id } = useParams();
  const { user: me } = useAuthStore();
  const [data, setData] = useState(null);
  const nav = useNavigate();

  useEffect(() => { api.get(`/users/${id}`).then((r) => setData(r.data)); }, [id]);

  const message = async () => {
    if (!me) return nav('/login');
    const { data: d } = await api.post('/messages', { userId: id });
    nav(`/chat/${d.conversation._id}`);
  };

  if (!data) return <div className="container-page py-8"><Skeleton className="h-40 w-full" /></div>;
  const { user, ratings, listings } = data;

  return (
    <div className="container-page py-8">
      <div className="card p-6 flex flex-col sm:flex-row gap-5 items-start">
        <Avatar src={user.avatar?.url} name={user.name} size={96} />
        <div className="flex-1">
          <h1 className="font-display text-2xl font-extrabold">{user.name}</h1>
          <div className="text-sm text-neutral-500 mt-1 flex items-center gap-3 flex-wrap">
            {user.location?.city && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5"/> {user.location.city}, {user.location.country}</span>}
            {user.ratingAverage > 0 && (
              <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500"/> {user.ratingAverage} ({user.ratingCount})</span>
            )}
            {user.isOnline && <span className="badge-sage">Online</span>}
          </div>
          {user.bio && <p className="mt-3 text-sm">{user.bio}</p>}
          {user._id !== me?._id && <Button onClick={message} className="mt-4"><MessageCircle className="w-4 h-4"/> Message</Button>}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr,320px] gap-6 mt-6">
        <div>
          <h2 className="font-semibold text-lg mb-3">Available items</h2>
          {listings.length === 0 ? <p className="text-sm text-neutral-500">No active listings.</p> :
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((l) => <ListingCard key={l._id} listing={{ ...l, owner: user }} />)}
            </div>
          }
        </div>
        <aside>
          <h2 className="font-semibold text-lg mb-3">Reviews</h2>
          <div className="space-y-3">
            {ratings.length === 0 && <p className="text-sm text-neutral-500">No reviews yet.</p>}
            {ratings.map((r) => (
              <div key={r._id} className="card p-4">
                <div className="flex items-center gap-2">
                  <Avatar src={r.fromUser?.avatar?.url} name={r.fromUser?.name} size={28} />
                  <div className="text-sm font-medium">{r.fromUser?.name}</div>
                  <div className="ml-auto text-amber-500 text-xs">{'★'.repeat(r.score)}</div>
                </div>
                {r.comment && <p className="text-sm mt-2 text-neutral-600 dark:text-neutral-300">{r.comment}</p>}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
