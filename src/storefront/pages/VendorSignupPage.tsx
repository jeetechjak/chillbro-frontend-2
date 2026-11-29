import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../config/api';

type SignupForm = {
  contact_person: string;
  business_name: string;
  phone_number: string;
  email: string;
  password: string;
  confirm_password: string;
  license_confirmed: boolean;
};

export default function VendorSignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<SignupForm>({ contact_person: '', business_name: '', phone_number: '', email: '', password: '', confirm_password: '', license_confirmed: false });
  const [otp, setOtp] = useState('');
  const [developmentOtp, setDevelopmentOtp] = useState('');
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const update = (name: keyof SignupForm, value: string | boolean) => setForm((current) => ({ ...current, [name]: value }));

  const requestOtp = async (event: FormEvent) => {
    event.preventDefault(); setError(''); setMessage('');
    const requiredFields: Array<[string, string]> = [
      [form.contact_person, 'Vendor name'],
      [form.business_name, 'Shop name'],
      [form.phone_number, 'Phone number'],
      [form.email, 'Email'],
      [form.password, 'Password'],
      [form.confirm_password, 'Confirm password'],
    ];
    const missingField = requiredFields.find(([value]) => !value.trim());
    if (missingField) return setError(`${missingField[1]} is required.`);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Enter a valid email address.');
    if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(form.password)) return setError('Password must be at least 8 characters and include a letter, a number, and a special character.');
    if (form.password !== form.confirm_password) return setError('Passwords do not match.');
    if (!form.license_confirmed) return setError('Please confirm that you have the proper liquor licence/certificates.');
    setLoading(true);
    try {
      const result = await apiRequest<{ testMode?: boolean; data: { otp?: string } }>('/api/vendors/send-otp', { method: 'POST', body: JSON.stringify(form) });
      setDevelopmentOtp(result.testMode && result.data.otp ? result.data.otp : '');
      setMessage('Your verification code has been generated. Enter it below to complete registration.');
      setStep('otp');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to start registration.'); }
    finally { setLoading(false); }
  };

  const verifyOtp = async (event: FormEvent) => {
    event.preventDefault(); setError(''); setMessage('');
    if (!/^\d{6}$/.test(otp)) return setError('Enter the six-digit verification code.');
    setLoading(true);
    try {
      await apiRequest('/api/vendors/vendor-register', { method: 'POST', body: JSON.stringify({ email: form.email, code: otp }) });
      navigate('/store/login', { state: { message: 'Vendor account created. You can now sign in.' } });
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to verify the code.'); }
    finally { setLoading(false); }
  };

  return <main className="store-page centered-page"><form noValidate className="auth-card vendor-signup-card" onSubmit={step === 'details' ? requestOtp : verifyOtp}>
    <span className="eyebrow">Partner with Chillbro</span><h1>{step === 'details' ? 'Become a Vendor' : 'Verify Your Email'}</h1>
    {step === 'details' ? <><p className="signup-intro">Create your vendor account and start selling with Chillbro.</p><div className="vendor-signup-grid">
      <label>Vendor name<input required value={form.contact_person} onChange={(e) => update('contact_person', e.target.value)} autoComplete="name" /></label>
      <label>Shop name<input required value={form.business_name} onChange={(e) => update('business_name', e.target.value)} autoComplete="organization" /></label>
      <label>Phone number<input required type="tel" value={form.phone_number} onChange={(e) => update('phone_number', e.target.value)} autoComplete="tel" /></label>
      <label>Email<input required type="email" value={form.email} onChange={(e) => update('email', e.target.value)} autoComplete="email" /></label>
      <label>Password<input required type="password" minLength={8} pattern="(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}" title="Use at least 8 characters with a letter, a number, and a special character." value={form.password} onChange={(e) => update('password', e.target.value)} autoComplete="new-password" /></label>
      <label>Confirm password<input required type="password" minLength={8} value={form.confirm_password} onChange={(e) => update('confirm_password', e.target.value)} autoComplete="new-password" /></label>
    </div><label className="license-check"><input required type="checkbox" checked={form.license_confirmed} onChange={(e) => update('license_confirmed', e.target.checked)} /><span>I confirm that I have the proper liquor licence/certificates.</span></label></> : <>
      <p>Enter the six-digit code sent to <strong>{form.email}</strong>.</p>{developmentOtp && <div className="development-otp">Development OTP: <strong>{developmentOtp}</strong></div>}<label>Verification code<input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} autoFocus /></label>
    </>}
    {message && <div className="success-message">{message}</div>}{error && <div className="form-error">{error}</div>}
    <button className="btn btn-wine" disabled={loading}>{loading ? 'Please wait...' : step === 'details' ? 'Send Verification Code' : 'Complete Signup'}</button>
    {step === 'otp' && <button type="button" className="btn btn-light signup-back" onClick={() => { setStep('details'); setError(''); setMessage(''); }}>Edit details</button>}
    <p>Already a vendor? <Link to="/store/login">Sign in</Link></p>
  </form></main>;
}
