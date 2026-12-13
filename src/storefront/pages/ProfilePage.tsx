import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../config/api';
import LoadingState from '../components/LoadingState';
import AccountSidebar from '../components/AccountSidebar';

type Customer = { full_name: string; email: string; phone_number: string; date_of_birth: string; gender?: string };
export default function ProfilePage() {
  const [profile, setProfile] = useState<Customer | null>(null); const [message, setMessage] = useState(''); const [error, setError] = useState('');
  const load = () => apiRequest<{ data: Customer }>('/api/customers/me').then((result) => setProfile(result.data)).catch((e) => setError(e.message));
  useEffect(() => { void load(); }, []);
  const update = (key: keyof Customer, value: string) => setProfile((current) => current ? { ...current, [key]: value } : current);
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (!profile) return; setError(''); setMessage(''); try { await apiRequest('/api/customers/me', { method: 'PATCH', body: JSON.stringify({ fullName: profile.full_name, phoneNumber: profile.phone_number }) }); setMessage('Profile updated successfully.'); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update profile.'); } };
  if (error && !profile) return <main className="store-page"><div className="store-state error">{error} <Link to="/store/login">Sign in</Link></div></main>;
  if (!profile) return <main className="store-page"><LoadingState /></main>;
  return <main className="store-page"><div className="account-layout"><AccountSidebar /><section><div className="store-heading"><div><span className="eyebrow">Your account</span><h1>Update Profile</h1><p>Manage your personal contact details.</p></div></div><div className="profile-form-shell"><header className="profile-form-header"><h2>Personal details</h2>{message && <div className="success-message">{message}</div>}{error && <div className="form-error">{error}</div>}</header><form className="profile-card form-grid" onSubmit={submit}><label>Full name<input value={profile.full_name} onChange={(e) => update('full_name', e.target.value)} /></label><label>Email<input value={profile.email} disabled /></label><label>Phone number<input value={profile.phone_number} onChange={(e) => update('phone_number', e.target.value)} /></label><label>Date of birth<input value={profile.date_of_birth || ''} disabled /></label><button className="btn btn-wine">Save Changes</button></form></div></section></div></main>;
}
