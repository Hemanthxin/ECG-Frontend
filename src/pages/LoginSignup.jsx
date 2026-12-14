import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { Eye, EyeOff } from 'lucide-react';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

/* Three leads drawn on standard ECG paper. Units are millimetres:
   25 mm/s, 10 mm/mV, calibration pulse 1 mV for 0.2 s. */
function leadPath(baseline, r, s, tw) {
  let d = `M0 ${baseline}h4v-10h5v10h3`;
  for (let x = 12; x < 200; x += 21) {
    d += `h2q1.5 -2.6 3 0h2l0.8 1L${x + 9} ${baseline - r}L${x + 10.2} ${baseline + s}L${x + 11} ${baseline}`
      + `h2.5q2.5 ${-tw * 2} 5 0h2.5`;
  }
  return d;
}

const LEADS = [
  { name: 'I',   y: 30, path: leadPath(30, 8, 2, 2.4) },
  { name: 'II',  y: 62, path: leadPath(62, 13, 3, 3.2) },
  { name: 'III', y: 94, path: leadPath(94, 7, 1.5, 1.6) },
];

function Traces({ ink, label }) {
  return LEADS.map(lead => (
    <g key={lead.name}>
      <path d={lead.path} fill="none" stroke={ink} strokeWidth="0.45" strokeLinejoin="round" strokeLinecap="round" />
      <text x="13" y={lead.y - 9} fontSize="3.6" fontWeight="600" fill={label}>{lead.name}</text>
    </g>
  ));
}

function ScanFigure() {
  return (
    <figure className="auth-scan" role="img" aria-label="Illustration: an ECG paper strip being turned into a digitized signal">
      <div className="scan">
        <svg viewBox="0 0 150 96" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
          <defs>
            <pattern id="mm" width="1" height="1" patternUnits="userSpaceOnUse">
              <path d="M1 0H0V1" fill="none" stroke="#f2cbc6" strokeWidth="0.08" />
            </pattern>
            <pattern id="mm5" width="5" height="5" patternUnits="userSpaceOnUse">
              <rect width="5" height="5" fill="url(#mm)" />
              <path d="M5 0H0V5" fill="none" stroke="#dd9690" strokeWidth="0.18" />
            </pattern>
          </defs>
          <rect x="-200" y="-100" width="600" height="320" fill="url(#mm5)" />
          <g transform="translate(0 -12)"><Traces ink="#2b2f36" label="#2b2f36" /></g>
        </svg>
        <svg className="scan-digital" viewBox="0 0 150 96" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
          <rect x="-200" y="-100" width="600" height="320" fill="#102d34" />
          <g transform="translate(0 -12)"><Traces ink="#6fd0b4" label="#ffffff" /></g>
        </svg>
        <span className="scan-edge" />
      </div>
      <figcaption className="scan-caption">
        <span>Paper scan, 25 mm/s, 10 mm/mV</span>
        <span>Digitized signal</span>
      </figcaption>
    </figure>
  );
}

export default function LoginSignup() {
  const navigate  = useNavigate();
  const { setUser } = useUser();

  const [isLogin, setIsLogin]               = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isLoading, setIsLoading]           = useState(false);
  const [errorMessage, setErrorMessage]     = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword]     = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');

  // --- STANDARD LOGIN / SIGNUP ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    // --- Password Validation for Signup ---
    if (!isLogin) {
      const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
      if (!passwordRegex.test(password)) {
        setErrorMessage('Password must be at least 8 characters, with 1 uppercase letter, 1 number, and 1 special character.');
        setIsLoading(false);
        return;
      }
    }

    const endpoint = isLogin ? '/api/login' : '/api/signup';
    const payload  = isLogin
      ? { email, password }
      : { full_name: fullName, email, password };

    try {
      const response = await fetch(`https://ecg-backend-60i9.onrender.com${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Something went wrong');

      if (isLogin) {
        localStorage.setItem('token', data.token);
        const existingUser  = JSON.parse(localStorage.getItem('user') || '{}');
        const fetchedName   = data.user?.name || data.user?.full_name || '';
        const nameParts     = fetchedName.trim().split(' ');
        const updatedUser   = {
          ...existingUser, ...data.user,
          firstName: nameParts[0]              || existingUser.firstName,
          lastName:  nameParts.slice(1).join(' ') || existingUser.lastName,
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        navigate(data.user.is_profile_complete ? '/dashboard' : '/onboarding');
      } else {
        setIsLogin(true);
        setSuccessMessage('Account created successfully! Please log in.');
        setPassword('');
      }
    } catch (error) {
      setErrorMessage(
        error.name === 'TypeError'
          ? 'Cannot connect to server. Ensure backend is running.'
          : error.message
      );
    } finally {
      setIsLoading(false);
    }
  };

  // --- GOOGLE LOGIN HANDLER ---
  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await fetch(`https://ecg-backend-60i9.onrender.com/api/google-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: credentialResponse.credential }),
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Google authentication failed');

      localStorage.setItem('token', data.token);
      const existingUser  = JSON.parse(localStorage.getItem('user') || '{}');
      const fetchedName   = data.user?.name || data.user?.full_name || '';
      const nameParts     = fetchedName.trim().split(' ');
      const updatedUser   = {
        ...existingUser, ...data.user,
        firstName: nameParts[0]              || existingUser.firstName,
        lastName:  nameParts.slice(1).join(' ') || existingUser.lastName,
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      navigate(data.user.is_profile_complete ? '/dashboard' : '/onboarding');
      
    } catch (error) {
      setErrorMessage(
        error.name === 'TypeError'
          ? 'Cannot connect to server. Ensure backend is running.'
          : error.message
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSuccessMessage('If an account exists with that email, a reset link has been sent.');
    }, 1500);
  };

  const switchMode = (toLogin) => {
    setIsLogin(toLogin);
    setIsForgotPassword(false);
    setErrorMessage('');
    setSuccessMessage('');
    setPassword('');
  };

  const title = isForgotPassword ? 'Reset your password' : isLogin ? 'Sign in' : 'Create your account';
  const intro = isForgotPassword
    ? "Enter your email and we'll send a reset link."
    : isLogin
      ? 'Use your email or Google account.'
      : 'You need an account to upload and review ECGs.';

  return (
    <GoogleOAuthProvider clientId="171092458336-m6pqptj3smouuc16pigrcu9l694jdqtv.apps.googleusercontent.com">
      <div className="auth">
        <aside className="auth-sheet">
          <div className="auth-intro">
            <h2>Turn paper ECGs into signal data</h2>
            <p>Upload a scan or photo of a 12-lead ECG. Review each lead as a waveform and export a PDF report.</p>
          </div>
          <ScanFigure />
        </aside>

        <main className="auth-main">
          <div className="auth-box">
            <div className="logo-plate">
              <img src="/cropped-cropped-IIHMR-Logo-03.png" alt="IIHMR Bangalore" />
            </div>

            <h1 className="auth-title">{title}</h1>
            <p className="muted" style={{ marginBottom: 24 }}>{intro}</p>

            {errorMessage && <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>{errorMessage}</div>}
            {successMessage && <div className="alert alert-success" role="status" style={{ marginBottom: 16 }}>{successMessage}</div>}

            {!isForgotPassword ? (
              <div className="form">
                <form onSubmit={handleSubmit} className="form">
                  {!isLogin && (
                    <div className="field">
                      <label className="label" htmlFor="full-name">Full name</label>
                      <input id="full-name" className="input" type="text" autoComplete="name" required
                        value={fullName} onChange={e => setFullName(e.target.value)} />
                    </div>
                  )}

                  <div className="field">
                    <label className="label" htmlFor="email">Email address</label>
                    <input id="email" className="input" type="email" autoComplete="email" required
                      value={email} onChange={e => setEmail(e.target.value)} />
                  </div>

                  <div className="field">
                    <div className="field-head">
                      <label className="label" htmlFor="password">Password</label>
                      {isLogin && (
                        <button type="button" className="link-btn small" onClick={() => setIsForgotPassword(true)}>
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="input-wrap">
                      <input id="password" className="input" type={showPassword ? 'text' : 'password'} required
                        autoComplete={isLogin ? 'current-password' : 'new-password'}
                        value={password} onChange={e => setPassword(e.target.value)} />
                      <button type="button" className="icon-btn" onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}>
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {!isLogin && <p className="hint">At least 8 characters, with 1 uppercase letter, 1 number and 1 special character.</p>}
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={isLoading}>
                    {isLoading
                      ? <><span className="spinner" /> Please wait…</>
                      : isLogin ? 'Sign in' : 'Create account'}
                  </button>
                </form>

                <div className="auth-divider">or</div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => setErrorMessage('Google Sign-In was unsuccessful. Please try again.')}
                    useOneTap
                    theme="outline"
                    width="100%"
                  />
                </div>

                <p className="secondary" style={{ textAlign: 'center' }}>
                  {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                  <button type="button" className="link-btn" onClick={() => switchMode(!isLogin)}>
                    {isLogin ? 'Create one' : 'Sign in'}
                  </button>
                </p>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="form">
                <div className="field">
                  <label className="label" htmlFor="reset-email">Email address</label>
                  <input id="reset-email" className="input" type="email" autoComplete="email" required />
                </div>
                <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={isLoading}>
                  {isLoading ? <><span className="spinner" /> Sending…</> : 'Send reset link'}
                </button>
                <button type="button" className="btn btn-block"
                  onClick={() => { setIsForgotPassword(false); setSuccessMessage(''); }}>
                  Back to sign in
                </button>
              </form>
            )}

            <p className="hint" style={{ textAlign: 'center', marginTop: 28 }}>
              By continuing, you agree to our{' '}
              <button type="button" className="link-btn" onClick={() => alert('Terms of Service will be available soon.')}>Terms of Service</button>
              {' '}and{' '}
              <button type="button" className="link-btn" onClick={() => alert('Privacy Policy will be available soon.')}>Privacy Policy</button>.
            </p>
          </div>
        </main>
      </div>
    </GoogleOAuthProvider>
  );
}
