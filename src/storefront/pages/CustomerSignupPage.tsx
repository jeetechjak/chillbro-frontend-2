import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../config/api';

const initial = { full_name: '', email: '', phone_number: '', date_of_birth: '', gender: '', password: '', confirm_password: '', address_line_1: '', address_line_2: '', city: '', state: 'NSW', postcode: '', age_proof_type: '', age_confirmed: false };
const ageProofTypes = [
  ['australian_driver_licence', 'Australian Driver Licence (physical or digital where permitted)'],
  ['australian_learner_permit', 'Australian Learner Permit (with photo)'],
  ['australian_proof_of_age_card', 'Proof of Age Card issued by an Australian state or territory (or equivalent Photo Card)'],
  ['australian_passport', 'Australian Passport'],
  ['foreign_passport', 'Foreign Passport'],
  ['keypass_identity_card', 'Keypass Identity Card (Australia Post) (where still valid)'],
] as const;

export default function CustomerSignupPage() {
  const [form, setForm] = useState(initial);
  const [proof, setProof] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const set = (key: keyof typeof form, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError('');
    if (!form.age_confirmed) return setError('You must confirm that you are at least 18 years old.');
    if (form.age_proof_type && !proof) return setError('Attach the selected photo ID proof, or clear the photo ID type.');
    if (proof && !form.age_proof_type) return setError('Select a photo ID type for the attached proof, or remove the file.');
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, String(value)));
    body.append('delivery_address', JSON.stringify({ address_line_1: form.address_line_1, address_line_2: form.address_line_2, city: form.city, state: form.state, postcode: form.postcode, country: 'Australia' }));
    if (proof) body.append('age_proof', proof);
    setLoading(true);
    try {
      await apiRequest('/api/customers/register', { method: 'POST', body });
      navigate('/store/login', { replace: true, state: { email: form.email, message: proof ? 'Account created. Your age proof is pending review.' : 'Account created. You can submit age proof later for verification.' } });
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Unable to create account.'); }
    finally { setLoading(false); }
  };

  return <main className="store-page centered-page"><form className="auth-card vendor-signup-card" noValidate onSubmit={submit}>
    <span className="eyebrow">Create your account</span><h1>Join Chillbro</h1><p className="signup-intro">Create your customer account for secure alcohol delivery and order tracking.</p>
    <div className="vendor-signup-grid">
      <label>Full name<input required value={form.full_name} onChange={(event) => set('full_name', event.target.value)} /></label>
      <label>Email<input required type="email" value={form.email} onChange={(event) => set('email', event.target.value)} /></label>
      <label>Phone number<input required inputMode="tel" value={form.phone_number} onChange={(event) => set('phone_number', event.target.value)} /></label>
      <label>Date of birth<input required type="date" value={form.date_of_birth} onChange={(event) => set('date_of_birth', event.target.value)} /></label>
      <label>Gender (optional)<select value={form.gender} onChange={(event) => set('gender', event.target.value)}><option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></select></label>
      <label>Photo ID type (optional)<select value={form.age_proof_type} onChange={(event) => set('age_proof_type', event.target.value)}><option value="">Select proof type</option>{ageProofTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Age proof (optional: JPG, PNG or PDF)<input type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={(event) => setProof(event.target.files?.[0] ?? null)} /></label>
      <label>Address line 1<input required value={form.address_line_1} onChange={(event) => set('address_line_1', event.target.value)} /></label>
      <label>Address line 2 (optional)<input value={form.address_line_2} onChange={(event) => set('address_line_2', event.target.value)} /></label>
      <label>City<input required value={form.city} onChange={(event) => set('city', event.target.value)} /></label>
      <label>State<input required value={form.state} onChange={(event) => set('state', event.target.value)} /></label>
      <label>Postcode<input required value={form.postcode} onChange={(event) => set('postcode', event.target.value)} /></label>
      <label>Password<input required type="password" value={form.password} onChange={(event) => set('password', event.target.value)} /></label>
      <label>Confirm password<input required type="password" value={form.confirm_password} onChange={(event) => set('confirm_password', event.target.value)} /></label>
    </div>
    <label className="signup-checkbox"><input type="checkbox" checked={form.age_confirmed} onChange={(event) => set('age_confirmed', event.target.checked)} /> I am at least 18 years old and agree to responsible service of alcohol requirements.</label>
    {error && <div className="form-error">{error}</div>}<button className="btn btn-wine" disabled={loading}>{loading ? 'Creating account…' : 'Create Account'}</button><p className="already-exist-link">Already have an account? <Link to="/store/login">Sign in</Link></p>
  </form></main>;
}
