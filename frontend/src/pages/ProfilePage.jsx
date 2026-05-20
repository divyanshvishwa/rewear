import { useEffect, useState } from 'react';
import { Camera, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { Avatar, Button, Input } from '../components/ui';
import { useAuthStore } from '../store/authStore';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({
    name: '', bio: '', city: '', country: '', preferences: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) setForm({
      name: user.name || '',
      bio: user.bio || '',
      city: user.location?.city || '',
      country: user.location?.country || '',
      preferences: (user.preferences || []).join(', '),
    });
  }, [user]);

  const onChange = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/users/me', {
        name: form.name,
        bio: form.bio,
        location: { city: form.city, country: form.country },
        preferences: form.preferences.split(',').map((s) => s.trim()).filter(Boolean),
      });
      updateUser(data.user);
      toast.success('Profile updated');
    } finally { setSaving(false); }
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData(); fd.append('avatar', file);
    try {
      const { data } = await api.patch('/users/me/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(data.user);
      toast.success('Avatar updated');
    } catch {}
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold mb-6">My profile</h1>

      <div className="card p-6 mb-6 flex items-center gap-5">
        <div className="relative">
          <Avatar src={user?.avatar?.url} name={user?.name} size={80} />
          <label className="absolute -bottom-1 -right-1 w-8 h-8 grid place-content-center rounded-full bg-sage-600 text-white cursor-pointer">
            <Camera className="w-4 h-4" />
            <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
          </label>
        </div>
        <div>
          <div className="font-semibold text-lg">{user?.name}</div>
          <div className="text-sm text-neutral-500">{user?.email}</div>
          {user?.ratingAverage > 0 && (
            <div className="text-xs text-amber-600 mt-1">★ {user.ratingAverage} ({user.ratingCount} reviews)</div>
          )}
        </div>
      </div>

      <form onSubmit={save} className="card p-6 space-y-5">
        <div>
          <label className="label">Display name</label>
          <Input value={form.name} onChange={onChange('name')} />
        </div>
        <div>
          <label className="label">Bio</label>
          <textarea className="input min-h-[120px]" value={form.bio} onChange={onChange('bio')} placeholder="A little about your style…" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="label">City</label><Input value={form.city} onChange={onChange('city')} /></div>
          <div><label className="label">Country</label><Input value={form.country} onChange={onChange('country')} /></div>
        </div>
        <div>
          <label className="label">Style preferences (comma separated)</label>
          <Input value={form.preferences} onChange={onChange('preferences')} placeholder="vintage, streetwear, minimal" />
          <p className="text-xs text-neutral-500 mt-1">These power your personalized recommendations.</p>
        </div>
        <div className="flex justify-end">
          <Button disabled={saving} type="submit"><Save className="w-4 h-4"/>{saving ? ' Saving…' : ' Save changes'}</Button>
        </div>
      </form>
    </div>
  );
}
