import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function AdminMessages() {
  const { token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/messages', { headers: { Authorization: `Bearer ${token}` } });
        setMessages(res.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load messages');
      } finally {
        setLoading(false);
      }
    };
    if (token) load();
  }, [token]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this message?')) return;
    try {
      await axios.delete(`/api/messages/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessages(prev => prev.filter(m => m._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to delete');
    }
  };

  if (loading) return <div>Loading messages...</div>;
  if (error) return <div className="text-red-400">{error}</div>;

  return (
    <div>
      <h2 className="font-display text-[22px]">Messages</h2>
      <div className="mt-[10px] grid gap-[10px]">
        {messages.length === 0 && <div className="p-[10px] border">No messages</div>}
        {messages.map(msg => (
          <div key={msg._id} className="p-[12px] border bg-black/10 flex justify-between items-start">
            <div>
              <div className="text-[13px] font-bold">{msg.name} <span className="text-muted text-[11px]">• {new Date(msg.createdAt).toLocaleString()}</span></div>
              <div className="text-[12px] mt-[6px]">{msg.message}</div>
              <div className="text-[11px] text-muted mt-[6px]">{msg.email} • {msg.ip}</div>
            </div>
            <div className="flex flex-col gap-[8px]">
              <button onClick={() => navigator.clipboard.writeText(msg.email)} className="button ghost">Copy Email</button>
              <button onClick={() => handleDelete(msg._id)} className="button danger">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
