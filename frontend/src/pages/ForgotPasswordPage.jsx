import { useState } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Button, Input } from '../components/ui';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setSent(true);
      if (data.resetUrl) toast(`Dev mode: ${data.resetUrl}`, { duration: 8000 });
    } finally { setLoading(false); }
  };

  return (
    <div className="container-page py-16 max-w-md mx-auto">
      <div className="card p-8">
        <h1 className="font-display text-2xl font-extrabold">Reset password</h1>
        {sent ? (
          <p className="text-sm text-neutral-500 mt-3">If that email exists, we’ve sent reset instructions.</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label">Email</label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <Button type="submit" disabled={loading} className="w-full">{loading ? 'Sending…' : 'Send reset link'}</Button>
          </form>
        )}
        <p className="text-sm text-neutral-500 text-center mt-6">
          <Link to="/login" className="text-sage-600 hover:text-sage-700 font-medium">Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
