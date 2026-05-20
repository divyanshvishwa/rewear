import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { Avatar, Badge, Button, Input } from '../../components/ui';
import { timeAgo } from '../../lib/utils';

export default function AdminUsersPage() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');

  const load = () => api.get('/admin/users', { params: { q: q || undefined } }).then((r) => setItems(r.data.items));
  useEffect(() => { load(); }, []);

  const toggleRole = async (u) => {
    const role = u.role === 'admin' ? 'user' : 'admin';
    await api.patch(`/admin/users/${u._id}/role`, { role });
    toast.success(`Set role to ${role}`);
    load();
  };

  const remove = async (u) => {
    if (!confirm(`Delete ${u.name}?`)) return;
    await api.delete(`/admin/users/${u._id}`);
    toast.success('User deleted');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-extrabold">Users</h1>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" />
          <Button type="submit">Search</Button>
        </form>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 dark:bg-neutral-900/50 text-xs uppercase tracking-wide text-left text-neutral-500">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3 hidden sm:table-cell">Joined</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {items.map((u) => (
              <tr key={u._id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar src={u.avatar?.url} name={u.name} size={36} />
                    <div>
                      <div className="font-medium">{u.name}</div>
                      <div className="text-xs text-neutral-500">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell text-neutral-500">{timeAgo(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <Badge tone={u.role === 'admin' ? 'sage' : 'neutral'}>{u.role}</Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="outline" size="sm" onClick={() => toggleRole(u)}>
                    {u.role === 'admin' ? 'Demote' : 'Promote'}
                  </Button>
                  <Button variant="ghost" size="sm" className="!text-red-600" onClick={() => remove(u)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
