import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, UserPlus } from 'lucide-react';

import logoLight from '../assets/IMG_9192.PNG';
import logoDark from '../assets/IMG_9192_dark.PNG';

export default function Register() {
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();
    // Simulate user creation
    navigate('/');
  };

  return (
    <div className="app-container flex items-center justify-center" style={{ background: 'var(--bg-main)', position: 'relative' }}>
      {/* Background Ambience */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0 }}>
        <div style={{ position: 'absolute', bottom: '20%', left: '10%', width: '400px', height: '400px', background: '#EC4899', filter: 'blur(120px)', opacity: 0.15, borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', top: '10%', right: '15%', width: '300px', height: '300px', background: 'var(--accent-primary)', filter: 'blur(100px)', opacity: 0.15, borderRadius: '50%' }}></div>
      </div>

      <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '2.5rem', zIndex: 10, position: 'relative' }}>
        <div className="text-center mb-6">
          <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
            <img src={logoLight} className="logo-light" alt="MotoPart Pro" style={{ maxHeight: '80px', maxWidth: '100%' }} />
            <img src={logoDark} className="logo-dark" alt="MotoPart Pro" style={{ maxHeight: '80px', maxWidth: '100%' }} />
          </div>
          <p className="text-tertiary">Create a Master or Staff account</p>
        </div>

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>First Name</label>
              <div className="search-container">
                <User className="search-icon" size={18} />
                <input type="text" required className="input-glass search-input" placeholder="Wrench" />
              </div>
            </div>
            <div>
              <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Last Name</label>
              <div className="search-container">
                <User className="search-icon" size={18} />
                <input type="text" required className="input-glass search-input" placeholder="Turner" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Email Address</label>
            <div className="search-container">
              <Mail className="search-icon" size={18} />
              <input type="email" required className="input-glass search-input" placeholder="staff@motopartpro.com" />
            </div>
          </div>

          <div>
            <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Role</label>
            <select className="input-glass" required>
              <option value="staff">Sales Staff</option>
              <option value="admin">Administrator</option>
              <option value="mechanic">Mechanic</option>
            </select>
          </div>

          <div>
            <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>Password</label>
            <div className="search-container">
              <Lock className="search-icon" size={18} />
              <input type="password" required className="input-glass search-input" placeholder="••••••••" />
            </div>
          </div>

          <button type="submit" className="btn btn-primary mt-4 w-full" style={{ padding: '0.9rem', fontSize: '1rem' }}>
            <UserPlus size={18} /> Create Account
          </button>
        </form>

        <div className="text-center mt-6" style={{ fontSize: '0.85rem' }}>
          <span className="text-tertiary">Already have access? </span>
          <NavLink to="/login" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 600 }}>Sign In</NavLink>
        </div>
      </div>
    </div>
  );
}
