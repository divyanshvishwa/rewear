import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import api from '../lib/api';
import ListingCard from '../components/ListingCard';
import { ListingGridSkeleton } from '../components/skeletons';
import { EmptyState } from '../components/ui';
import { Link } from 'react-router-dom';

export default function WishlistPage() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    api.get('/users/me/wishlist').then((r) => setItems(r.data.listings));
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold mb-6">Your wishlist</h1>
      {items === null && <ListingGridSkeleton n={4} />}
      {items?.length === 0 && (
        <EmptyState
          icon={Heart}
          title="Nothing saved yet"
          description="Tap the heart on any listing to save it here."
          action={<Link to="/marketplace" className="btn-primary">Browse marketplace</Link>}
        />
      )}
      {items && items.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((l) => <ListingCard key={l._id} listing={l} onWishlistChange={(_id, added) => !added && setItems(items.filter((i) => i._id !== _id))} />)}
        </div>
      )}
    </div>
  );
}
