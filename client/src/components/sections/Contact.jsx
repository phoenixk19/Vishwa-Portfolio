import axios from 'axios';
import { useState } from 'react';

export default function Contact({ data }) {
  if (!data) return null;

  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const form = e.target;
    const name = form.elements[0].value;
    const email = form.elements[1].value;
    const message = form.elements[2].value;
    try {
      setSending(true);
      const res = await axios.post('/api/contact', { name, email, message });
      setSuccess(res.data?.message || 'TRANSMISSION SENT SUCCESSFULLY.');
      form.reset();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="contact-section section" id="contact">
      <div className="contact-shell tilt-card">
        <div className="contact-grid-bg"></div>
        <div className="contact-copy reveal visible">
          <h2 dangerouslySetInnerHTML={{ __html: data.heading.replace('Signal.', '<em>Signal.</em>') }} />
          <p>{data.description}</p>
          <div>
            <a href={`mailto:${data.email}`} className="email-link">{data.email} <b>↗</b></a>
            {data.phone && <a href={`tel:${data.phone}`} className="email-link" style={{ marginLeft: 18 }}>{data.phone} <b>↗</b></a>}
          </div>
          <div className="contact-mini">
            <span>RESIDENCE: EARTH</span>
            <span>ENCRYPTION: NONE</span>
          </div>
        </div>

        <div className="contact-terminal glass-panel reveal visible" style={{ transitionDelay: '100ms' }}>
          <form onSubmit={handleSubmit}>
            <label>
              Identity (Name)
              <input type="text" required />
            </label>
            <label>
              Return Address (Email)
              <input type="email" required />
            </label>
            <label>
              Payload (Message)
              <textarea required></textarea>
            </label>
            {error && <div className="p-[12px] border border-red-500/40 bg-red-500/10 text-red-500 text-[11px] text-center mb-[10px]">{error}</div>}
            {success && <div className="p-[12px] border border-emerald-500/40 bg-emerald-500/10 text-emerald-500 text-[11px] text-center mb-[10px]">{success}</div>}
            <button type="submit" disabled={sending} className="button primary magnetic">
              <span>{sending ? 'Transmitting...' : 'Execute Transmission'}</span><b>→</b>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
