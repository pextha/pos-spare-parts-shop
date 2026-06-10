import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { User as UserIcon, Lock, LogIn } from 'lucide-react';
import { apiFetch } from '../utils/api';

import logoDark from '../assets/IMG_9192_dark.PNG';

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });

      if (res.ok && res.data?.success) {
        localStorage.setItem('token', res.data.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.data.user));
        navigate('/');
      } else {
        setErrorMsg(res.data?.error?.message || 'Invalid credentials');
      }
    } catch (err) {
      setErrorMsg('Failed to connect to server');
    }
  };

  return (
    <div className="app-container flex items-center justify-center" style={{ background: 'var(--bg-main)', position: 'relative' }}>
      {/* Background Ambience */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '10%', left: '20%', width: '400px', height: '400px', background: 'var(--accent-primary)', filter: 'blur(100px)', opacity: 0.15, borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', bottom: '10%', right: '20%', width: '300px', height: '300px', background: '#EC4899', filter: 'blur(100px)', opacity: 0.15, borderRadius: '50%' }}></div>
      </div>

      <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', padding: '2.5rem', zIndex: 10, position: 'relative' }}>
        <div className="text-center mb-8">
          <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
            <img src={logoDark} alt="MotoPart Pro" style={{ maxHeight: '80px', maxWidth: '100%', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }} />
          </div>
          <p className="text-tertiary">Sign in to your POS terminal</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          {errorMsg && (
            <div style={{ padding: '0.5rem', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--status-danger)', fontSize: '0.85rem', textAlign: 'center' }}>
              {errorMsg}
            </div>
          )}
          <div>
            <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Username</label>
            <div className="search-container">
              <UserIcon className="search-icon" size={18} />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-glass search-input"
                placeholder="admin"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
              <label className="text-secondary" style={{ fontSize: '0.85rem' }}>Password</label>
              <a href="#" className="text-primary" style={{ fontSize: '0.75rem', textDecoration: 'none', color: 'var(--accent-primary)' }}>Forgot Password?</a>
            </div>
            <div className="search-container">
              <Lock className="search-icon" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-glass search-input"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary mt-4 w-full" style={{ padding: '0.9rem', fontSize: '1rem' }}>
            <LogIn size={18} /> Access Terminal
          </button>
        </form>

        <div className="text-center mt-6" style={{ fontSize: '0.85rem' }}>
          <span className="text-tertiary">Don't have an account? </span>
          <NavLink to="/register" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 600 }}>Create User</NavLink>
        </div>
      </div>
    </div>
  );
}
