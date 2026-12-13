import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { apiRequest } from '../../config/api';
import AccountSidebar from '../components/AccountSidebar';

const label = (value: string) => value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function SupportTicketDetailPage() {
  const { publicId = '' } = useParams();
  const [ticket, setTicket] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [sending, setSending] = useState(false);
  const load = () => apiRequest<{ data: any }>(`/api/support-tickets/${publicId}`).then((result) => setTicket(result.data)).catch((requestError) => setError(requestError.message));
  useEffect(() => { void load(); }, [publicId]);
  const reply = async (event: React.FormEvent) => { event.preventDefault(); if (!message.trim()) return; setSending(true); setError(''); setNotice(''); try { await apiRequest(`/api/support-tickets/${publicId}/messages`, { method: 'POST', body: JSON.stringify({ message: message.trim() }) }); setMessage(''); setNotice('Your reply has been sent.'); await load(); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to send reply.'); } finally { setSending(false); } };
  if (error && !ticket) return <main className="store-page"><div className="store-state error">{error} <Link className="store-link" to="/store/support">Back to support</Link></div></main>;
  if (!ticket) return <main className="store-page"><div className="store-state">Loading ticket…</div></main>;
  return <main className="store-page"><div className="account-layout"><AccountSidebar /><section className="support-detail-page">
    <Link className="back-link" to="/store/support"><Icon name="fa-solid fa-arrow-left" /> Back to support centre</Link>
    <header className="support-detail-header"><div className="support-detail-header__icon"><Icon name="fa-solid fa-ticket" /></div><div><span className="eyebrow">{ticket.ticket_number}</span><h1>{ticket.subject}</h1><p>Created {new Date(ticket.created_at).toLocaleDateString()} · We’ll keep you updated here.</p></div></header>
    <div className="support-detail-facts"><div><span><Icon name="fa-solid fa-circle-info" /> Status</span><strong className={`status-badge ${ticket.status}`}>{label(ticket.status)}</strong></div><div><span><Icon name="fa-solid fa-flag" /> Priority</span><strong className={`support-priority support-priority--${ticket.priority}`}>{label(ticket.priority)}</strong></div><div><span><Icon name="fa-solid fa-layer-group" /> Category</span><strong>{label(ticket.category)}</strong></div>{ticket.order_id && <div><span><Icon name="fa-solid fa-box" /> Related order</span><strong>{ticket.order_number || ticket.order_id}</strong></div>}</div>
    <section className="support-conversation"><header><div><span className="support-form__icon"><Icon name="fa-solid fa-comments" /></span><div><h2>Conversation</h2><p>Messages between you and the ChillBro support team.</p></div></div><span className="support-conversation__count">{ticket.messages?.length || 0} messages</span></header><div className="support-thread">{ticket.messages?.length ? ticket.messages.map((item: any) => <article className={`ticket-message ${item.sender_type === 'customer' ? 'is-customer' : 'is-support'}`} key={item.id}><div className="ticket-message__avatar"><Icon name={item.sender_type === 'customer' ? 'fa-regular fa-user' : 'fa-solid fa-headset'} /></div><div className="ticket-message__body"><div className="ticket-message__meta"><strong>{item.sender_name || (item.sender_type === 'customer' ? 'You' : 'ChillBro Support')}</strong><small>{new Date(item.created_at).toLocaleString()}</small></div><p>{item.message}</p></div></article>) : <div className="support-empty"><Icon name="fa-regular fa-comments" /><strong>No messages yet</strong></div>}</div></section>
    <form className="profile-card support-reply" onSubmit={reply}><header><span className="support-form__icon"><Icon name="fa-solid fa-reply" /></span><div><h2>Reply to this ticket</h2><p>Our team will see your response immediately.</p></div></header><label>Message<textarea required rows={5} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write your reply..." /></label>{error && <div className="form-error">{error}</div>}{notice && <div className="success-message">{notice}</div>}<footer><small><Icon name="fa-solid fa-lock" /> Keep personal information secure</small><button className="btn btn-wine" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send reply'} <Icon name="fa-solid fa-paper-plane" /></button></footer></form>
  </section></div></main>;
}
