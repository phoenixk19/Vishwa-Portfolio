import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import MatrixCanvas from '../components/canvas/MatrixCanvas';
import ParticleCanvas from '../components/canvas/ParticleCanvas';
import CodeCanvas from '../components/canvas/CodeCanvas';
import EvilModeOverlay from '../components/EvilModeOverlay';
import Cursor from '../components/Cursor';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('login');
  const [recoveryUsername, setRecoveryUsername] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetMessage('');

    if (!recoveryUsername.trim()) {
      setResetError('Please enter your username');
      return;
    }

    if (!securityQuestion.trim()) {
      setResetError('Please enter your security question');
      return;
    }

    if (!securityAnswer.trim()) {
      setResetError('Please enter your security answer');
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setResetError('Password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match');
      return;
    }

    setResetLoading(true);
    try {
      const res = await axios.post('/api/auth/forgot-password', {
        username: recoveryUsername.trim(),
        securityQuestion: securityQuestion.trim(),
        securityAnswer: securityAnswer.trim(),
        newPassword,
      });
      setResetMessage(res.data.message || 'Password reset successfully');
      setUsername(recoveryUsername.trim());
      setPassword(newPassword);
      setMode('login');
      setRecoveryUsername('');
      setSecurityQuestion('');
      setSecurityAnswer('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setResetError(err.response?.data?.message || 'Unable to reset password');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <>
      <Cursor />
      <EvilModeOverlay />

      <MatrixCanvas />
      <CodeCanvas />
      <ParticleCanvas />
      <div className="noise" aria-hidden="true"></div>
      <div className="scanline" aria-hidden="true"></div>

      <div className="min-h-screen grid place-items-center relative z-10 p-[20px]">
        <div className="contact-terminal glass-panel reveal visible tilt-card w-full max-w-[420px]">
          <div className="mb-[15px] pb-[15px] border-b border-line flex justify-between items-end">
            <div>
              <span className="text-accent text-[10px] tracking-[0.15em] uppercase block mb-[5px]">SYSTEM ACCESS</span>
              <h1 className="m-0 font-display text-[26px] text-text">Admin Portal</h1>
            </div>
            <a href="/" className="text-muted text-[10px] hover:text-accent tracking-[0.1em] uppercase">← Back</a>
          </div>

          {error && (
            <div className="p-[12px] border border-red-500/40 bg-red-500/10 text-red-500 text-[11px] text-center mb-[5px]">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleSubmit}>
              <label>
                Operator ID
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  autoFocus
                />
              </label>
              <label>
                Passcode
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                className="button primary magnetic mt-[10px]"
              >
                <span>{loading ? 'Authenticating...' : 'Execute Login'}</span><b>→</b>
              </button>
            </form>
          ) : (
            <form onSubmit={handleForgotSubmit}>
              {resetMessage && (
                <div className="p-[12px] border border-emerald-500/40 bg-emerald-500/10 text-emerald-500 text-[11px] text-center mb-[10px]">
                  {resetMessage}
                </div>
              )}
              {resetError && (
                <div className="p-[12px] border border-red-500/40 bg-red-500/10 text-red-500 text-[11px] text-center mb-[10px]">
                  {resetError}
                </div>
              )}

              <label>
                Operator ID
                <input
                  type="text"
                  value={recoveryUsername}
                  onChange={e => setRecoveryUsername(e.target.value)}
                  required
                  autoFocus
                />
              </label>
              <label>
                Security Question
                <input
                  type="text"
                  value={securityQuestion}
                  onChange={e => setSecurityQuestion(e.target.value)}
                  required
                />
              </label>
              <label>
                Security Answer
                <input
                  type="text"
                  value={securityAnswer}
                  onChange={e => setSecurityAnswer(e.target.value)}
                  required
                />
              </label>
              <label>
                New Passcode
                <input
                  type="password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  required
                />
              </label>
              <label>
                Confirm Passcode
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                />
              </label>

              <button
                type="submit"
                disabled={resetLoading}
                className="button primary magnetic mt-[10px]"
              >
                <span>{resetLoading ? 'Resetting...' : 'Reset Password'}</span><b>→</b>
              </button>
            </form>
          )}

          <div className="mt-[10px] text-right">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'forgot' : 'login');
                setError('');
                setResetError('');
                setResetMessage('');
              }}
              className="text-muted text-[10px] hover:text-accent tracking-[0.1em] uppercase"
            >
              {mode === 'login' ? 'Forgot Passcode?' : 'Back to Login'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
