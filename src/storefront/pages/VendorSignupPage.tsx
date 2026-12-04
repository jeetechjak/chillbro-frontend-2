import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../config/api';

const DEFAULT_RESEND_COOLDOWN_SECONDS = 60;

type SignupForm = {
  contact_person: string;
  business_name: string;
  phone_number: string;
  email: string;
  password: string;
  confirm_password: string;
  license_confirmed: boolean;
};

type OtpResponse = {
  testMode?: boolean;
  data: { otp?: string; resend_after_seconds?: number };
};

const countdownLabel = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export default function VendorSignupPage() {
  const [form, setForm] = useState<SignupForm>({ contact_person: '', business_name: '', phone_number: '', email: '', password: '', confirm_password: '', license_confirmed: false });
  const [otp, setOtp] = useState('');
  const [developmentOtp, setDevelopmentOtp] = useState('');
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendAvailableAt, setResendAvailableAt] = useState<number | null>(null);
  const [secondsUntilResend, setSecondsUntilResend] = useState(0);
  const [registrationComplete, setRegistrationComplete] = useState(false);

  useEffect(() => {
    if (!resendAvailableAt) return;
    const updateCountdown = () => {
      const remaining = Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000));
      setSecondsUntilResend(remaining);
      if (!remaining) setResendAvailableAt(null);
    };
    updateCountdown();
    const interval = window.setInterval(updateCountdown, 250);
    return () => window.clearInterval(interval);
  }, [resendAvailableAt]);

  const startResendCooldown = (seconds = DEFAULT_RESEND_COOLDOWN_SECONDS) => {
    setResendAvailableAt(Date.now() + Math.max(1, seconds) * 1000);
  };

  const update = (name: keyof SignupForm, value: string | boolean) => {
    setForm((current) => ({ ...current, [name]: value }));
    // A previously displayed OTP is no longer valid after registration details change.
    setOtp('');
    setDevelopmentOtp('');
  };

  const validateDetails = () => {
    const requiredFields: Array<[string, string]> = [[form.contact_person, 'Vendor name'], [form.business_name, 'Shop name'], [form.phone_number, 'Phone number'], [form.email, 'Email'], [form.password, 'Password'], [form.confirm_password, 'Confirm password']];
    const missingField = requiredFields.find(([value]) => !value.trim());
    if (missingField) return `${missingField[1]} is required.`;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Enter a valid email address.';
    if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(form.password)) return 'Password must be at least 8 characters and include a letter, a number, and a special character.';
    if (form.password !== form.confirm_password) return 'Passwords do not match.';
    if (!form.license_confirmed) return 'Please confirm that you have the proper liquor licence/certificates.';
    return '';
  };

  const requestOtp = async (event?: FormEvent) => {
    event?.preventDefault();
    setError('');
    setMessage('');
    const validationError = validateDetails();
    if (validationError) return setError(validationError);

    setLoading(true);
    try {
      const result = await apiRequest<OtpResponse>('/api/vendors/send-otp', { method: 'POST', body: JSON.stringify(form) });
      setOtp('');
      setDevelopmentOtp(result.data.otp || '');
      startResendCooldown(result.data.resend_after_seconds ?? DEFAULT_RESEND_COOLDOWN_SECONDS);
      setMessage(step === 'otp' ? 'A new verification code has been generated. The previous code is no longer valid.' : 'Your verification code has been generated. Enter it below to complete registration.');
      setStep('otp');
    } catch (requestError) {
      const requestMessage = requestError instanceof Error ? requestError.message : 'Unable to send a verification code.';
      const retryMatch = requestMessage.match(/wait\s+(\d+)\s+seconds/i);
      if (retryMatch) startResendCooldown(Number(retryMatch[1]));
      setError(requestMessage);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!/^\d{6}$/.test(otp)) return setError('Enter the six-digit verification code.');
    setLoading(true);
    try {
      await apiRequest('/api/vendors/vendor-register', { method: 'POST', body: JSON.stringify({ email: form.email, code: otp }) });
      setRegistrationComplete(true);
    } catch (verificationError) {
      setError(verificationError instanceof Error ? verificationError.message : 'Unable to verify the code.');
    } finally {
      setLoading(false);
    }
  };

  const editDetails = () => {
    setStep('details');
    setOtp('');
    setDevelopmentOtp('');
    setResendAvailableAt(null);
    setError('');
    setMessage('');
  };

  const detailsLocked = step === 'otp';

  if (registrationComplete) {
    return <main className="store-page centered-page"><section className="success-card" aria-labelledby="vendor-registration-success">
      <i className="fa-solid fa-circle-check" aria-hidden="true" />
      <h1 id="vendor-registration-success">Registration successful</h1>
      <p>Your vendor account has been created successfully. Please check your email inbox for the login link and follow the instructions to access your account.</p>
      <p>We&apos;re excited to have you onboard. Wishing you a great start and a successful partnership with us!</p>
      <Link className="btn btn-wine" to="/">Visit Home</Link>
    </section></main>;
  }

  return <main className="store-page centered-page"><form noValidate className="auth-card vendor-signup-card" onSubmit={step === 'details' ? requestOtp : verifyOtp}>
    <span className="eyebrow">Partner with Chillbro</span><h1>Become a Vendor</h1>
    <p className="signup-intro">Create your vendor account and start selling with Chillbro.</p><div className="vendor-signup-grid">
      <label>Vendor name<input required disabled={detailsLocked} value={form.contact_person} onChange={(e) => update('contact_person', e.target.value)} autoComplete="name" /></label>
      <label>Shop name<input required disabled={detailsLocked} value={form.business_name} onChange={(e) => update('business_name', e.target.value)} autoComplete="organization" /></label>
      <label>Phone number<input required disabled={detailsLocked} type="tel" value={form.phone_number} onChange={(e) => update('phone_number', e.target.value)} autoComplete="tel" /></label>
      <label>Email<input required disabled={detailsLocked} type="email" value={form.email} onChange={(e) => update('email', e.target.value)} autoComplete="email" /></label>
      <label>Password<input required disabled={detailsLocked} type="password" minLength={8} pattern="(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}" title="Use at least 8 characters with a letter, a number, and a special character." value={form.password} onChange={(e) => update('password', e.target.value)} autoComplete="new-password" /></label>
      <label>Confirm password<input required disabled={detailsLocked} type="password" minLength={8} value={form.confirm_password} onChange={(e) => update('confirm_password', e.target.value)} autoComplete="new-password" /></label>
    </div><label className="license-check"><input required disabled={detailsLocked} type="checkbox" checked={form.license_confirmed} onChange={(e) => update('license_confirmed', e.target.checked)} /><span>I confirm that I have the proper liquor licence/certificates.</span></label>
    {step === 'otp' && <section className="vendor-otp-section" aria-labelledby="vendor-otp-heading">
      <h2 id="vendor-otp-heading">Enter your verification code</h2><p>Enter the six-digit code shown below for <strong>{form.email}</strong>.</p>{developmentOtp && <div className="development-otp">Verification code: <strong>{developmentOtp}</strong></div>}<label>Verification code<input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} autoFocus /></label>
    </section>}
    {message && <div className="success-message">{message}</div>}{error && <div className="form-error">{error}</div>}
    <button className="btn btn-wine" disabled={loading}>{loading ? 'Please wait...' : step === 'details' ? 'Send Verification Code' : 'Complete Signup'}</button>
    {step === 'otp' && <><button type="button" className="btn btn-light signup-back" onClick={editDetails}>Edit details</button><button type="button" className="btn btn-light signup-back" disabled={loading || secondsUntilResend > 0} onClick={() => void requestOtp()}>{secondsUntilResend > 0 ? `Resend code in ${countdownLabel(secondsUntilResend)}` : 'Resend verification code'}</button></>}
    <p className="already-exist-link">Already a vendor? <Link to="/store/login">Sign in</Link></p>
  </form></main>;
}
