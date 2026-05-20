import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, MapPin, Repeat, MessageCircle, Flag, Tag, Star, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { Badge, Avatar, Button, EmptyState } from '../components/ui';
import Modal from '../components/ui/Modal';
import { Skeleton } from '../components/ui';
import { titleize, timeAgo } from '../lib/utils';
import { useAuthStore } from '../store/authStore';

export default function ListingDetailPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [listing, setListing] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [showSwap, setShowSwap] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [myListings, setMyListings] = useState([]);
  const [offeredId, setOfferedId] = useState('');
  const [note, setNote] = useState('');
  const [reportReason, setReportReason] = useState('');
  const nav = useNavigate();

  useEffect(() => {
    api.get(`/listings/${id}`).then((r) => setListing(r.data.listing));
    if (user) api.post(`/users/me/recently-viewed/${id}`).catch(() => {});
  }, [id, user]);

  useEffect(() => {
    if (showSwap && user) {
      api.get('/listings/mine').then((r) =>
        setMyListings(r.data.items.filter((l) => l.status === 'available'))
      );
    }
  }, [showSwap, user]);

  const submitSwap = async () => {
    if (!offeredId) return toast.error('Pick an item to offer');
    try {
      await api.post('/swaps', { offeredItem: offeredId, requestedItem: id, note });
      toast.success('Swap request sent!');
      setShowSwap(false);
      nav('/swaps');
    } catch {}
  };

  const submitReport = async () => {
    if (!reportReason.trim()) return toast.error('Please describe the issue');
    try {
      await api.post('/reports', { listingId: id, reason: reportReason });
      toast.success('Thanks — our team will review.');
      setShowReport(false);
      setReportReason('');
    } catch {}
  };

  const message = async () => {
    if (!user) return nav('/login');
    try {
      const { data } = await api.post('/messages', { userId: listing.owner._id, listingId: id });
      nav(`/chat/${data.conversation._id}`);
    } catch {}
  };

  if (!listing) {
    return (
      <div className="container-page py-8 grid md:grid-cols-2 gap-8">
        <Skeleton className="aspect-square w-full" />
        <div className="space-y-3">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  const isOwner = user?._id === listing.owner._id;

  return (
    <div className="container-page py-8">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Gallery */}
        <div>
          <div className="aspect-square rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-800">
            <img src={listing.images[activeImg]?.url} alt={listing.title} className="w-full h-full object-cover" />
          </div>
          {listing.images.length > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto">
              {listing.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 ${activeImg === i ? 'border-sage-600' : 'border-transparent'}`}>
                  <img src={img.url} className="w-full h-full object-cover" alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            <Badge tone="sage">{titleize(listing.category)}</Badge>
            <Badge tone="neutral">{titleize(listing.condition)}</Badge>
            {listing.status !== 'available' && <Badge tone="amber">{titleize(listing.status)}</Badge>}
          </div>
          <h1 className="font-display text-3xl font-extrabold mt-3">{listing.title}</h1>
          <p className="text-sm text-neutral-500 mt-1">{listing.brand || '—'} · {titleize(listing.gender)} · Size {listing.size}</p>

          <div className="flex items-center gap-4 mt-4">
            {!!listing.swapValue && <div className="text-2xl font-bold text-sage-700">≈ ₹{listing.swapValue}</div>}
            <div className="flex items-center gap-3 text-xs text-neutral-500">
              <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5"/> {listing.views} views</span>
              <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5"/> {listing.favoritesCount}</span>
              <span>{timeAgo(listing.createdAt)}</span>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed whitespace-pre-line">{listing.description}</p>

          <dl className="grid grid-cols-2 gap-3 mt-6 text-sm">
            <Detail label="Color" value={listing.color || '—'} />
            <Detail label="Material" value={listing.material || '—'} />
            <Detail label="City" value={listing.location?.city || '—'} />
            <Detail label="Country" value={listing.location?.country || '—'} />
          </dl>

          {listing.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {listing.tags.map((t) => <span key={t} className="badge-neutral"><Tag className="w-3 h-3" /> {t}</span>)}
            </div>
          )}

          <div className="flex flex-wrap gap-2 mt-6">
            {!isOwner && listing.status === 'available' && (
              <Button onClick={() => (user ? setShowSwap(true) : nav('/login'))}>
                <Repeat className="w-4 h-4" /> Propose swap
              </Button>
            )}
            {!isOwner && (
              <Button variant="outline" onClick={message}>
                <MessageCircle className="w-4 h-4" /> Message
              </Button>
            )}
            {!isOwner && user && (
              <Button variant="ghost" onClick={() => setShowReport(true)}>
                <Flag className="w-4 h-4" /> Report
              </Button>
            )}
            {isOwner && (
              <Link to={`/listings/${listing._id}/edit`} className="btn-outline">Edit listing</Link>
            )}
          </div>

          {/* Owner */}
          <Link to={`/users/${listing.owner._id}`} className="mt-8 flex items-center gap-3 card p-4 hover:shadow-md transition">
            <Avatar src={listing.owner.avatar?.url} name={listing.owner.name} size={48} />
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{listing.owner.name}</div>
              <div className="text-xs text-neutral-500 flex items-center gap-2">
                <MapPin className="w-3 h-3" /> {listing.owner.location?.city || 'Unknown'}
                {listing.owner.ratingAverage > 0 && (
                  <>
                    <span>·</span>
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span>{listing.owner.ratingAverage} ({listing.owner.ratingCount})</span>
                  </>
                )}
              </div>
            </div>
            <span className="text-sm text-sage-600 font-medium">View profile →</span>
          </Link>
        </div>
      </div>

      {/* Swap modal */}
      <Modal open={showSwap} onClose={() => setShowSwap(false)} title="Propose a swap" className="max-w-2xl">
        <div>
          <p className="text-sm text-neutral-500 mb-4">Pick one of your available listings to offer.</p>
          {myListings.length === 0 ? (
            <EmptyState
              title="No available listings"
              description="Upload an item first to make swap offers."
              action={<Link to="/listings/new" className="btn-primary">List an item</Link>}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-72 overflow-auto">
                {myListings.map((l) => (
                  <button
                    key={l._id}
                    onClick={() => setOfferedId(l._id)}
                    className={`relative text-left rounded-xl overflow-hidden border-2 ${offeredId === l._id ? 'border-sage-600' : 'border-transparent'}`}
                  >
                    <img src={l.images[0]?.url} alt="" className="aspect-square w-full object-cover" />
                    <div className="p-2 bg-white dark:bg-neutral-900">
                      <div className="text-xs font-medium truncate">{l.title}</div>
                      {!!l.swapValue && <div className="text-xs text-sage-600">≈ ₹{l.swapValue}</div>}
                    </div>
                  </button>
                ))}
              </div>

              {offeredId && (
                <ValueCompare
                  offered={myListings.find((l) => l._id === offeredId)}
                  requested={listing}
                />
              )}

              <div className="mt-4">
                <label className="label">Note (optional)</label>
                <textarea className="input min-h-[80px]" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a friendly message…" />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setShowSwap(false)}>Cancel</Button>
                <Button onClick={submitSwap}>Send swap request</Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Report modal */}
      <Modal open={showReport} onClose={() => setShowReport(false)} title="Report this listing">
        <textarea className="input min-h-[120px]" value={reportReason} onChange={(e) => setReportReason(e.target.value)} placeholder="What's wrong with this listing?" />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => setShowReport(false)}>Cancel</Button>
          <Button variant="danger" onClick={submitReport}>Submit report</Button>
        </div>
      </Modal>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="bg-neutral-50 dark:bg-neutral-900/50 rounded-lg p-3">
      <dt className="text-xs text-neutral-500">{label}</dt>
      <dd className="font-medium mt-0.5">{value}</dd>
    </div>
  );
}

function ValueCompare({ offered, requested }) {
  if (!offered || !requested) return null;
  const diff = (requested.swapValue || 0) - (offered.swapValue || 0);
  return (
    <div className="mt-4 rounded-xl bg-sage-50 dark:bg-sage-900/30 p-4 text-sm">
      <div className="font-semibold mb-1">Value comparison</div>
      <div className="text-xs text-neutral-600 dark:text-neutral-300">
        You offer <strong>₹{offered.swapValue || 0}</strong> · You ask <strong>₹{requested.swapValue || 0}</strong>
      </div>
      {diff === 0 && <div className="text-sage-700 dark:text-sage-300 mt-1">✓ Perfectly balanced.</div>}
      {diff > 0 && <div className="text-amber-700 dark:text-amber-300 mt-1">⚠ You're underpaying by ${diff}. Consider adding a small extra or a note.</div>}
      {diff < 0 && <div className="text-amber-700 dark:text-amber-300 mt-1">⚠ You're overpaying by ${Math.abs(diff)}. Maybe ask for an extra item.</div>}
    </div>
  );
}
