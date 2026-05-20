import { create } from 'zustand';
import api from '../lib/api';
import { getSocket } from '../lib/socket';
import toast from 'react-hot-toast';

export const useNotificationStore = create((set, get) => ({
  items: [],
  unread: 0,
  fetch: async () => {
    try {
      const { data } = await api.get('/notifications', { _silent: true });
      set({ items: data.items, unread: data.unread });
    } catch {}
  },
  subscribe: () => {
    const s = getSocket();
    if (!s) return () => {};
    const handler = (n) => {
      set({ items: [n, ...get().items], unread: get().unread + 1 });
      toast(n.message, { icon: '🔔' });
    };
    s.off('notification:new');
    s.on('notification:new', handler);
    return () => s.off('notification:new', handler);
  },
  markRead: async (id) => {
    await api.patch(`/notifications/${id}/read`);
    set({
      items: get().items.map((n) => (n._id === id ? { ...n, read: true } : n)),
      unread: Math.max(0, get().unread - 1),
    });
  },
  markAllRead: async () => {
    await api.patch('/notifications/read-all');
    set({ items: get().items.map((n) => ({ ...n, read: true })), unread: 0 });
  },
}));
