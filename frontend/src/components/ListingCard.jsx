import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MapPin } from 'lucide-react';
import { Badge, Avatar } from './ui';
import { titleize } from '../lib/utils';
import { useState } from 'react';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

export default function ListingCard({ listing, onWishlistChange }) {
  const { user } = useAuthStore();
  const [inWishlist, setInWishlist] = useState(
    user?.wishlist?.some?.((id) => (id?._id || id) === listing._id)
  );
  const [busy, setBusy] = useState(false);

  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || busy) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/users/me/wishlist/${listing._id}`);
      setInWishlist(data.added);
      onWishlistChange?.(listing._id, data.added);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 240, damping: 22 }}
    >
      <Link to={`/listings/${listing._id}`} className="group block card overflow-hidden p-0">
        <div className="relative aspect-[4/5] overflow-hidden bg-neutral-100 dark:bg-neutral-800">
          <img
            src={listing.images?.[0]?.url}
            alt={listing.title}
            loading="lazy"
            className="w-full h-full object-cover transition group-hover:scale-[1.04]"
          />
          {user && (
            <button
              onClick={toggleWishlist}
              className="absolute top-2.5 right-2.5 w-9 h-9 grid place-content-center rounded-full bg-white/90 dark:bg-neutral-900/80 backdrop-blur hover:scale-105 transition"
              aria-label="Wishlist"
            >
              <Heart className={`w-4 h-4 ${inWishlist ? 'fill-rose-500 text-rose-500' : 'text-neutral-700 dark:text-neutral-200'}`} />
            </button>
          )}
          {listing.status !== 'available' && (
            <div className="absolute top-2.5 left-2.5">
              <Badge tone="amber">{titleize(listing.status)}</Badge>
            </div>
          )}
        </div>
        <div className="p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-neutral-500 truncate">{listing.brand || titleize(listing.category)}</p>
              <h3 className="font-semibold text-sm leading-tight truncate mt-0.5">{listing.title}</h3>
            </div>
            {!!listing.swapValue && (
              <Badge tone="sage" className="shrink-0">≈ ₹{listing.swapValue}</Badge>
            )}
          </div>
          <div className="flex items-center gap-2 mt-2.5 text-xs text-neutral-500">
            <span>Size {listing.size}</span>
            <span>•</span>
            <span>{titleize(listing.condition)}</span>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2 min-w-0">
              <Avatar src={listing.owner?.avatar?.url} name={listing.owner?.name} size={22} />
              <span className="text-xs truncate">{listing.owner?.name}</span>
            </div>
            {listing.location?.city && (
              <span className="text-xs text-neutral-500 flex items-center gap-1 shrink-0">
                <MapPin className="w-3 h-3" /> {listing.location.city}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
