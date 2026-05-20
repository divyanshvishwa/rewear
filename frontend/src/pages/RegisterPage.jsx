import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { Button, Input } from '../components/ui';

const schema = z.object({
  name: z.string().min(2, 'Min 2 characters').max(80),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Min 6 characters'),
});

export default function RegisterPage() {
  const { register: registerUser } = useAuthStore();
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      await registerUser(values);
      toast.success('Welcome to ReWear!');
      nav('/dashboard');
    } catch {} finally { setLoading(false); }
  };

  return (
    <div className="container-page py-16 max-w-md mx-auto">
      <div className="card p-8">
        <h1 className="font-display text-2xl font-extrabold">Create your account</h1>
        <p className="text-sm text-neutral-500 mt-1">Join the circular fashion movement.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="label">Full name</label>
            <Input placeholder="Jane Doe" {...register('name')} />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Email</label>
            <Input type="email" placeholder="you@example.com" {...register('email')} />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Password</label>
            <Input type="password" placeholder="At least 6 characters" {...register('password')} />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>
          <Button type="submit" disabled={loading} className="w-full">{loading ? 'Creating…' : 'Create account'}</Button>
          <p className="text-xs text-neutral-500 text-center">
            By signing up you agree to our terms & privacy policy.
          </p>
        </form>

        <p className="text-sm text-neutral-500 text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-sage-600 hover:text-sage-700 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
