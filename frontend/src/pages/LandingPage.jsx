import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Leaf, Repeat, ShieldCheck, Users, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../lib/api';
import ListingCard from '../components/ListingCard';
import { ListingGridSkeleton } from '../components/skeletons';

export default function LandingPage() {
  const [trending, setTrending] = useState(null);

  useEffect(() => {
    api.get('/listings/trending', { _silent: true })
      .then((r) => setTrending(r.data.items))
      .catch(() => setTrending([]));
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-sage-50 via-white to-sand-50 dark:from-neutral-900 dark:via-neutral-950 dark:to-neutral-900" />
        <div className="absolute -top-32 -right-20 w-[40rem] h-[40rem] -z-10 bg-sage-200/40 dark:bg-sage-900/20 rounded-full blur-3xl" />
        <div className="container-page py-20 md:py-28 grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.5}}>
            <span className="badge-sage mb-5"><Leaf className="w-3.5 h-3.5" /> Sustainable fashion · 2026</span>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">
              Swap clothes,<br />
              <span className="text-sage-600">not the planet.</span>
            </h1>
            <p className="mt-5 text-lg text-neutral-600 dark:text-neutral-400 max-w-lg">
              Join a community of fashion-lovers exchanging pre-loved pieces.
              Discover unique style, save money, and keep clothes out of landfill.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/marketplace" className="btn-primary"> Browse marketplace <ArrowRight className="w-4 h-4" /></Link>
              <Link to="/register" className="btn-outline">Create free account</Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
              {[['12k+','Items swapped'],['5k+','Active swappers'],['98%','Happy traders']].map(([v,l]) => (
                <div key={l}>
                  <div className="text-2xl font-bold text-sage-600">{v}</div>
                  <div className="text-xs text-neutral-500">{l}</div>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} transition={{duration:0.7,delay:0.1}} className="relative">
            <div className="grid grid-cols-2 gap-4">
              {[
                '1544022613-e87ca75a784a', // wool coat
                '1595777457583-95e059d581b8', // silk slip dress
                '1591047139829-d91aecb6caea', // denim jacket
                '1542291026-7eec264c27ff', // white sneakers
              ].map((id, i) => (
                <img
                  key={id}
                  src={`https://images.unsplash.com/photo-${id}?w=600&q=80&auto=format&fit=crop`}
                  alt=""
                  className={`rounded-3xl shadow-soft object-cover w-full ${i%2 ? 'aspect-[4/5] mt-8' : 'aspect-[4/5]'}`}
                />
              ))}
            </div>
            <div className="absolute -bottom-4 -left-4 card p-3 flex items-center gap-3 max-w-xs">
              <span className="w-10 h-10 rounded-xl bg-sage-100 dark:bg-sage-900/40 text-sage-700 grid place-content-center"><Sparkles className="w-5 h-5"/></span>
              <div>
                <div className="text-sm font-semibold">Aarav just swapped</div>
                <div className="text-xs text-neutral-500">a Levi's jacket for vintage Sambas</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-page py-16 md:py-24">
        <h2 className="font-display text-3xl md:text-4xl font-extrabold text-center">How ReWear works</h2>
        <p className="text-center text-neutral-500 mt-3 max-w-xl mx-auto">Three steps to refresh your closet — no money required.</p>
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {[
            { icon: Users, title: '1. List your pieces', desc: 'Upload photos and details of clothes you no longer wear.' },
            { icon: Repeat, title: '2. Swap & negotiate', desc: 'Browse, send swap requests, and chat in real-time to agree.' },
            { icon: ShieldCheck, title: '3. Trade safely', desc: 'Confirm the swap, ship your item, and rate your match.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6">
              <div className="w-12 h-12 rounded-xl bg-sage-100 dark:bg-sage-900/40 text-sage-700 dark:text-sage-300 grid place-content-center mb-4">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg">{title}</h3>
              <p className="text-sm text-neutral-500 mt-1.5">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TRENDING */}
      <section className="container-page pb-20">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold">Trending right now</h2>
            <p className="text-sm text-neutral-500 mt-1">Hot pieces being swapped this week.</p>
          </div>
          <Link to="/marketplace" className="text-sm font-medium text-sage-600 hover:text-sage-700">View all →</Link>
        </div>
        {!trending && <ListingGridSkeleton n={4} />}
        {trending && trending.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {trending.slice(0, 8).map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="container-page pb-24">
        <div className="rounded-3xl p-10 md:p-16 bg-gradient-to-br from-sage-600 to-sage-800 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,white,transparent_40%)]" />
          <div className="relative max-w-2xl">
            <h3 className="font-display text-3xl md:text-4xl font-extrabold">Refresh your wardrobe, not the landfill.</h3>
            <p className="mt-3 text-white/80">Join thousands of swappers giving clothes a second life.</p>
            <div className="mt-6 flex gap-3">
              <Link to="/register" className="btn bg-white text-sage-700 hover:bg-sand-100">Start swapping</Link>
              <Link to="/marketplace" className="btn border border-white/40 text-white hover:bg-white/10">Explore</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
