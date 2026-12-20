import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL, apiRequest } from '../../config/api';
import LoadingState from '../components/LoadingState';
import AccountSidebar from '../components/AccountSidebar';

type AgeProof = { id: string; mime_type: string; proof_type: string; verification_status: 'pending' | 'verified' | 'rejected'; original_file_name?: string | null };
type Customer = { full_name: string; email: string; phone_number: string; date_of_birth: string; gender?: string; address_line_1: string; address_line_2?: string | null; city: string; state?: string | null; postcode: string; age_proof?: AgeProof | null };
const proofTypes = [['australian_driver_licence', 'Australian Driver Licence'], ['australian_learner_permit', 'Australian Learner Permit'], ['australian_proof_of_age_card', 'Australian Proof of Age Card'], ['australian_passport', 'Australian Passport'], ['foreign_passport', 'Foreign Passport'], ['keypass_identity_card', 'Keypass Identity Card']] as const;

function ProofPreview({ file, saved }: { file: File | null; saved?: AgeProof | null }) {
  const [localUrl, setLocalUrl] = useState('');
  const [failed, setFailed] = useState('');
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLocalUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!file && !saved) return null;
  const mime = file ? file.type : saved?.mime_type;
  if (!mime || !['image/jpeg', 'image/png', 'application/pdf'].includes(mime)) {
    return <p role="alert">Select a JPG, PNG or PDF to preview.</p>;
  }
  const url = file ? localUrl : `${API_BASE_URL}/api/customers/me/age-proof?v=${saved?.id}`;
  const pdf = mime === 'application/pdf';
  return <div className="form-help">
    <p>{file ? `Not yet saved: ${file.name}` : `Current proof: ${saved?.original_file_name} · Status: ${saved?.verification_status}`}</p>
    {url && !pdf && (failed === url ? <p>Image preview unavailable.</p> :
      <img src={url} alt="Age proof preview" width="180" style={{ maxWidth: '100%', height: 'auto' }} onError={() => setFailed(url)} />)}
    {url && <p><a className="btn btn-light" href={url} target="_blank" rel="noopener noreferrer">
      {pdf ? 'Preview PDF' : 'View full image'} ↗
    </a></p>}
  </div>;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Customer | null>(null); const [proof, setProof] = useState<File | null>(null); const [proofType, setProofType] = useState(''); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [saving, setSaving] = useState(false);
  const load = () => apiRequest<{ data: Customer }>('/api/customers/me').then((result) => { setProfile(result.data); setProofType(result.data.age_proof?.proof_type ?? ''); }).catch((e) => setError(e.message));
  useEffect(() => { void load(); }, []);
  const update = (key: keyof Customer, value: string) => setProfile((current) => current ? { ...current, [key]: value } : current);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); if (!profile) return; setError(''); setMessage('');
    if (proof && !proofType) return setError('Select a photo ID type for the uploaded proof.');
    const body = new FormData(); body.append('fullName', profile.full_name); body.append('phoneNumber', profile.phone_number); body.append('dateOfBirth', profile.date_of_birth.slice(0, 10)); body.append('ageProofType', proofType); body.append('addressLine1', profile.address_line_1); body.append('addressLine2', profile.address_line_2 ?? ''); body.append('city', profile.city); body.append('state', profile.state ?? ''); body.append('postcode', profile.postcode); if (proof) body.append('age_proof', proof);
    setSaving(true); try { await apiRequest('/api/customers/me', { method: 'PATCH', body }); setProof(null); setMessage('Profile updated successfully.'); await load(); window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to update profile.'); } finally { setSaving(false); }
  };
  if (error && !profile) return <main className="store-page"><div className="store-state error">{error} <Link to="/store/login">Sign in</Link></div></main>;
  if (!profile) return <main className="store-page"><LoadingState /></main>;
  return <main className="store-page"><div className="account-layout"><AccountSidebar /><section>
    <div className="store-heading"><div><span className="eyebrow">Your account</span><h1>Update Profile</h1><p>Manage your personal details, delivery address and age verification.</p></div></div>
    <div className="profile-form-shell"><header className="profile-form-header"><h2>Customer profile</h2>{message && <div className="success-message">{message}</div>}{error && <div className="form-error">{error}</div>}</header>
      <form className="profile-card form-grid" onSubmit={submit}>
        <label>Full name<input required value={profile.full_name} onChange={(e) => update('full_name', e.target.value)} /></label><label>Email<input value={profile.email} readOnly /></label><label>Phone number<input required value={profile.phone_number} onChange={(e) => update('phone_number', e.target.value)} /></label><label>Date of birth<input required type="date" value={profile.date_of_birth?.slice(0, 10) ?? ''} max={new Date().toISOString().slice(0, 10)} onChange={(e) => update('date_of_birth', e.target.value)} /></label>
        <label>Address line 1<input required value={profile.address_line_1} onChange={(e) => update('address_line_1', e.target.value)} /></label><label>Address line 2 (optional)<input value={profile.address_line_2 ?? ''} onChange={(e) => update('address_line_2', e.target.value)} /></label><label>City<input required value={profile.city} onChange={(e) => update('city', e.target.value)} /></label><label>State<input required value={profile.state ?? ''} onChange={(e) => update('state', e.target.value)} /></label><label>Postcode<input required value={profile.postcode} onChange={(e) => update('postcode', e.target.value)} /></label>
        <div className="form-section-title">Age proof (optional)</div><label>Photo ID type<select value={proofType} onChange={(e) => setProofType(e.target.value)}><option value="">Select proof type</option>{proofTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Age proof (JPG, PNG or PDF)<input key={profile.age_proof?.id ?? "empty"} disabled={saving} type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={(e) => setProof(e.target.files?.[0] ?? null)} /></label>
        <ProofPreview file={proof} saved={profile.age_proof} />
        <div className="profile-form-actions"><button className="btn btn-wine" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button><Link className="btn btn-light" to="/store/reset-password">Reset password</Link></div>
      </form>
    </div>
  </section></div></main>;
}
