import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Shirt } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Button, Input } from '../components/ui';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const { login } = useAuthStore();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/dashboard';
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      toast.success('Welcome back!');
      nav(next);
    } catch {} finally { setLoading(false); }
  };

  return (
    <div className="container-page py-16 grid md:grid-cols-2 gap-12 items-center">
      <motion.div initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} className="hidden md:block">
        <div className="rounded-3xl bg-gradient-to-br from-sage-100 to-sand-100 dark:from-sage-900/40 dark:to-sand-900/30 p-10 h-[520px] relative overflow-hidden">
          <span className="w-12 h-12 rounded-2xl bg-sage-600 text-white grid place-content-center mb-6"><Shirt /></span>
          <h2 className="font-display text-3xl font-extrabold">Welcome back.</h2>
          <p className="text-neutral-600 dark:text-neutral-300 mt-2 max-w-sm">Continue your sustainable fashion journey.</p>
          <img src="https://picsum.photos/seed/rewear-login/600/600" className="absolute -bottom-10 -right-10 w-80 rounded-3xl shadow-soft" alt="" />
        </div>
      </motion.div>

      <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className="max-w-md w-full mx-auto card p-8">
        <h1 className="font-display text-2xl font-extrabold">Sign in to ReWear</h1>
        <p className="text-sm text-neutral-500 mt-1">Welcome back, please enter your details.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="label">Email</label>
            <Input type="email" placeholder="you@example.com" {...register('email')} />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Password</label>
            <Input type="password" placeholder="••••••••" {...register('password')} />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>
          <div className="text-right">
            <Link to="/forgot-password" className="text-sm text-sage-600 hover:text-sage-700">Forgot password?</Link>
          </div>
          <Button type="submit" disabled={loading} className="w-full">{loading ? 'Signing in…' : 'Sign in'}</Button>
        </form>

        <p className="text-sm text-neutral-500 text-center mt-6">
          New to ReWear?{' '}
          <Link to="/register" className="text-sage-600 hover:text-sage-700 font-medium">Create an account</Link>
        </p>
      </motion.div>
    </div>
  );
}
