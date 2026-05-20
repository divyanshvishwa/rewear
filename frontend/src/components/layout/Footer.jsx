import { Link } from 'react-router-dom';
import { Shirt, Github, Twitter, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 mt-16">
      <div className="container-page py-12 grid gap-8 md:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2 font-display font-extrabold text-lg">
            <span className="w-9 h-9 rounded-xl bg-sage-600 text-white grid place-content-center">
              <Shirt className="w-5 h-5" />
            </span>
            ReWear
          </Link>
          <p className="mt-3 text-sm text-neutral-500 max-w-xs">
            Swap clothes, not the planet. A community-driven marketplace for sustainable fashion.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Platform</h4>
          <ul className="space-y-2 text-sm text-neutral-500">
            <li><Link to="/marketplace" className="hover:text-sage-600">Browse</Link></li>
            <li><Link to="/listings/new" className="hover:text-sage-600">List an item</Link></li>
            <li><Link to="/dashboard" className="hover:text-sage-600">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-neutral-500">
            <li><a href="#" className="hover:text-sage-600">About</a></li>
            <li><a href="#" className="hover:text-sage-600">Careers</a></li>
            <li><a href="#" className="hover:text-sage-600">Sustainability</a></li>
            <li><a href="#" className="hover:text-sage-600">Press</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Follow</h4>
          <div className="flex gap-3 text-neutral-500">
            <a href="#" className="hover:text-sage-600"><Twitter className="w-5 h-5" /></a>
            <a href="#" className="hover:text-sage-600"><Instagram className="w-5 h-5" /></a>
            <a href="#" className="hover:text-sage-600"><Github className="w-5 h-5" /></a>
          </div>
        </div>
      </div>

      <div className="border-t border-neutral-200 dark:border-neutral-800">
        <div className="container-page py-5 text-xs text-neutral-500 flex items-center justify-between flex-wrap gap-2">
          <p>© {new Date().getFullYear()} ReWear. All rights reserved.</p>
          <p>Made with 🌱 for a circular wardrobe.</p>
        </div>
      </div>
    </footer>
  );
}
