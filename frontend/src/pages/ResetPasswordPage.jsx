import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { Button, Input } from '../components/ui';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const nav = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return toast.error('Min 6 characters');
    setLoading(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password });
      localStorage.setItem('token', data.token);
      toast.success('Password updated!');
      nav('/dashboard');
    } finally { setLoading(false); }
  };

  return (
    <div className="container-page py-16 max-w-md mx-auto">
      <div className="card p-8">
        <h1 className="font-display text-2xl font-extrabold">Set a new password</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label">New password</label>
            <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <Button type="submit" disabled={loading} className="w-full">{loading ? 'Saving…' : 'Update password'}</Button>
        </form>
        <p className="text-sm text-neutral-500 text-center mt-6">
          <Link to="/login" className="text-sage-600 hover:text-sage-700 font-medium">Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
