import React, { useEffect, useState } from 'react';
import { Trash2, MailOpen, Archive, Loader2, Inbox } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';

export default function MessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const toast = useToast();

  const load = () => {
    setLoading(true);
    const qs = filter === 'all' ? '' : `?status=${filter}`;
    apiFetch(`/messages${qs}`)
      .then(setMessages)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [filter]);

  async function updateStatus(id, status) {
    try {
      await apiFetch(`/messages/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success(`Marked as ${status}.`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this message permanently?')) return;
    try {
      await apiFetch(`/messages/${id}`, { method: 'DELETE' });
      toast.success('Message deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Contact Messages</h1>
          <p className="text-sm text-stone-500 mt-1">Submissions captured from the portfolio contact form.</p>
        </div>
        <div className="flex gap-1.5 bg-white border border-stone-200 rounded-lg p-1">
          {['all', 'unread', 'read', 'archived'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                filter === tab ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading messages...</span>
        </div>
      ) : messages.length === 0 ? (
        <div className="card p-12 text-center space-y-2">
          <Inbox className="w-8 h-8 mx-auto text-stone-300" />
          <p className="font-medium text-stone-700">No messages in this view</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className={`card p-5 space-y-3 ${msg.status === 'unread' ? 'border-teal-300' : ''}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-stone-900">{msg.subject || 'Portfolio Inquiry'}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                      msg.status === 'unread'
                        ? 'bg-teal-50 text-teal-700'
                        : msg.status === 'archived'
                        ? 'bg-stone-100 text-stone-500'
                        : 'bg-blue-50 text-blue-700'
                    }`}>
                      {msg.status}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    From <strong className="text-stone-700">{msg.name}</strong> ({msg.email}) · {msg.created_at}
                  </p>
                </div>
                <div className="flex gap-2">
                  {msg.status === 'unread' && (
                    <button onClick={() => updateStatus(msg.id, 'read')} className="btn-secondary py-1.5 px-3 text-xs">
                      <MailOpen className="w-3.5 h-3.5" /> Mark Read
                    </button>
                  )}
                  {msg.status !== 'archived' && (
                    <button onClick={() => updateStatus(msg.id, 'archived')} className="btn-secondary py-1.5 px-3 text-xs">
                      <Archive className="w-3.5 h-3.5" /> Archive
                    </button>
                  )}
                  <button onClick={() => handleDelete(msg.id)} className="btn-danger">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-stone-700 whitespace-pre-wrap leading-relaxed bg-stone-50 rounded-lg p-3.5 border border-stone-100">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
