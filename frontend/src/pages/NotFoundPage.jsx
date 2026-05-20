import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container-page py-20 text-center">
      <div className="font-display text-6xl font-extrabold text-sage-600">404</div>
      <h1 className="font-display text-2xl font-bold mt-4">Page not found</h1>
      <p className="text-neutral-500 mt-2">The page you're looking for has wandered off into the closet.</p>
      <Link to="/" className="btn-primary inline-flex mt-6">Back to home</Link>
    </div>
  );
}
