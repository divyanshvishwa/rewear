import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom';
import { Send, Image as ImageIcon, MessagesSquare } from 'lucide-react';
import api from '../lib/api';
import { getSocket } from '../lib/socket';
import { Avatar, Button, EmptyState } from '../components/ui';
import { timeAgo } from '../lib/utils';
import { useAuthStore } from '../store/authStore';

export default function ChatPage() {
  const { id: routeId } = useParams();
  const [params] = useSearchParams();
  const withUserId = params.get('with');
  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [typing, setTyping] = useState(false);
  const { user } = useAuthStore();
  const nav = useNavigate();
  const scrollRef = useRef(null);
  const typingTimeout = useRef(null);

  // Load conversations
  useEffect(() => {
    api.get('/messages').then((r) => setConversations(r.data.items));
  }, []);

  // Resolve initial active conversation from URL or `with`
  useEffect(() => {
    (async () => {
      if (routeId) {
        const found = conversations.find((c) => c._id === routeId);
        if (found) return setActive(found);
        // load directly
        const { data } = await api.get(`/messages/${routeId}`);
        setActive(data.conversation);
      } else if (withUserId) {
        const { data } = await api.post('/messages', { userId: withUserId });
        nav(`/chat/${data.conversation._id}`);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeId, withUserId, conversations.length]);

  // Load messages + socket subscribe
  useEffect(() => {
    if (!active) return;
    api.get(`/messages/${active._id}`).then((r) => setMessages(r.data.messages));

    const s = getSocket();
    if (!s) return;
    s.emit('conversation:join', active._id);
    s.emit('message:seen', { conversationId: active._id });

    const onNew = (msg) => {
      if (msg.conversation === active._id) {
        setMessages((m) => [...m, msg]);
        if (msg.sender !== user._id) s.emit('message:seen', { conversationId: active._id });
      } else {
        // bump conversation list
        setConversations((cs) => {
          const updated = cs.map((c) => c._id === msg.conversation ? { ...c, lastMessage: msg.content || '📷', lastMessageAt: msg.createdAt } : c);
          return updated.sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));
        });
      }
    };
    const onTyping = ({ userId, isTyping }) => {
      if (userId !== user._id) setTyping(isTyping);
    };
    const onSeen = ({ userId }) => {
      if (userId !== user._id) setMessages((m) => m.map((msg) => msg.sender === user._id ? { ...msg, seen: true } : msg));
    };

    s.on('message:new', onNew);
    s.on('typing', onTyping);
    s.on('message:seen', onSeen);

    return () => {
      s.emit('conversation:leave', active._id);
      s.off('message:new', onNew);
      s.off('typing', onTyping);
      s.off('message:seen', onSeen);
    };
  }, [active, user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const onType = () => {
    const s = getSocket();
    if (!s || !active) return;
    s.emit('typing', { conversationId: active._id, isTyping: true });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => s.emit('typing', { conversationId: active._id, isTyping: false }), 1200);
  };

  const send = async (e) => {
    e?.preventDefault();
    if (!active || (!text.trim() && files.length === 0)) return;
    const fd = new FormData();
    if (text.trim()) fd.append('content', text.trim());
    files.forEach((f) => fd.append('images', f));
    setText(''); setFiles([]);
    try {
      await api.post(`/messages/${active._id}/messages`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    } catch {}
  };

  const otherParticipant = (c) => c.participants.find((p) => p._id !== user._id);

  return (
    <div className="container-page py-6 h-[calc(100vh-64px)]">
      <div className="grid md:grid-cols-[320px,1fr] gap-4 h-full">
        {/* Sidebar */}
        <aside className="card p-2 overflow-y-auto">
          <h2 className="font-semibold p-3">Messages</h2>
          {conversations.length === 0 && (
            <p className="text-sm text-neutral-500 p-3">No conversations yet.</p>
          )}
          {conversations.map((c) => {
            const other = otherParticipant(c);
            const unread = c.unread?.[user._id] || 0;
            return (
              <Link
                key={c._id}
                to={`/chat/${c._id}`}
                className={`flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition ${active?._id === c._id ? 'bg-neutral-100 dark:bg-neutral-800' : ''}`}
              >
                <div className="relative">
                  <Avatar src={other?.avatar?.url} name={other?.name} size={40} />
                  {other?.isOnline && <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-sage-500 border-2 border-white dark:border-neutral-900" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium text-sm truncate">{other?.name}</div>
                    <div className="text-[10px] text-neutral-400">{timeAgo(c.lastMessageAt)}</div>
                  </div>
                  <div className="text-xs text-neutral-500 truncate">{c.lastMessage || 'Start chatting'}</div>
                </div>
                {unread > 0 && <span className="badge-sage">{unread}</span>}
              </Link>
            );
          })}
        </aside>

        {/* Thread */}
        <section className="card flex flex-col overflow-hidden">
          {!active ? (
            <EmptyState icon={MessagesSquare} title="Select a conversation" description="Pick a chat on the left to start messaging." />
          ) : (
            <>
              <header className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-3">
                <Avatar src={otherParticipant(active)?.avatar?.url} name={otherParticipant(active)?.name} size={40} />
                <div className="flex-1 min-w-0">
                  <Link to={`/users/${otherParticipant(active)?._id}`} className="font-semibold hover:underline">
                    {otherParticipant(active)?.name}
                  </Link>
                  <div className="text-xs text-neutral-500">
                    {typing ? 'typing…' : otherParticipant(active)?.isOnline ? 'online' : `last seen ${timeAgo(otherParticipant(active)?.lastSeen)}`}
                  </div>
                </div>
              </header>

              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2">
                {messages.map((m, idx) => {
                  const mine = m.sender === user._id || m.sender?._id === user._id;
                  const prev = messages[idx - 1];
                  const showAvatar = !prev || (prev.sender !== m.sender && prev.sender?._id !== m.sender?._id);
                  return (
                    <div key={m._id || idx} className={`flex gap-2 ${mine ? 'justify-end' : 'justify-start'}`}>
                      {!mine && showAvatar && <Avatar src={otherParticipant(active)?.avatar?.url} name={otherParticipant(active)?.name} size={28} />}
                      {!mine && !showAvatar && <div className="w-7" />}
                      <div className={`max-w-[75%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                        {m.images?.length > 0 && (
                          <div className="grid grid-cols-2 gap-1 mb-1">
                            {m.images.map((img, i) => <img key={i} src={img.url} alt="" className="rounded-lg max-w-[160px]" />)}
                          </div>
                        )}
                        {m.content && (
                          <div className={`rounded-2xl px-3.5 py-2 text-sm ${mine ? 'bg-sage-600 text-white rounded-br-md' : 'bg-neutral-100 dark:bg-neutral-800 rounded-bl-md'}`}>
                            {m.content}
                          </div>
                        )}
                        <div className="text-[10px] text-neutral-400 mt-0.5">
                          {timeAgo(m.createdAt)} {mine && (m.seen ? '· Seen' : '· Sent')}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {typing && <div className="text-xs text-neutral-400 ml-9">typing…</div>}
              </div>

              {files.length > 0 && (
                <div className="flex gap-2 px-4 py-2 border-t border-neutral-200 dark:border-neutral-800">
                  {files.map((f, i) => (
                    <div key={i} className="relative">
                      <img src={URL.createObjectURL(f)} className="w-14 h-14 rounded-lg object-cover" alt="" />
                      <button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute -top-1 -right-1 bg-black/60 text-white text-xs rounded-full w-4 h-4 grid place-content-center">×</button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={send} className="p-3 border-t border-neutral-200 dark:border-neutral-800 flex gap-2 items-center">
                <label className="btn-ghost !p-2 cursor-pointer">
                  <ImageIcon className="w-5 h-5" />
                  <input
                    type="file" accept="image/*" multiple className="hidden"
                    onChange={(e) => setFiles((prev) => [...prev, ...Array.from(e.target.files || [])].slice(0, 4))}
                  />
                </label>
                <input
                  className="input flex-1"
                  placeholder="Type a message…"
                  value={text}
                  onChange={(e) => { setText(e.target.value); onType(); }}
                />
                <Button type="submit"><Send className="w-4 h-4"/></Button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
