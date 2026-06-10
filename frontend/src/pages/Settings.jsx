import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Shield, Power, KeyRound, Check, X, CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function Settings() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showClearDataModal, setShowClearDataModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    role: 'cashier'
  });
  const [newPassword, setNewPassword] = useState('');
  const [confirmClearText, setConfirmClearText] = useState('');

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchUsers = async () => {
    setLoading(true);
    const res = await apiFetch('/users');
    if (res.ok && res.data?.success) {
      setUsers(res.data.data);
    } else {
      setErrorMsg(res.error?.message || 'Failed to load users');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleShowMessage = (msg, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setSuccessMsg('');
    } else {
      setSuccessMsg(msg);
      setErrorMsg('');
    }
    setTimeout(() => {
      setErrorMsg('');
      setSuccessMsg('');
    }, 5000);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      handleShowMessage('Password must be at least 6 characters', true);
      return;
    }
    const res = await apiFetch('/users', {
      method: 'POST',
      body: JSON.stringify(formData)
    });

    if (res.ok) {
      handleShowMessage('User created successfully');
      setShowCreateModal(false);
      setFormData({ name: '', username: '', password: '', role: 'cashier' });
      fetchUsers();
    } else {
      handleShowMessage(res.error?.message || 'Failed to create user', true);
    }
  };

  const handleToggleActive = async (id, currentStatus) => {
    const res = await apiFetch(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: !currentStatus })
    });
    if (res.ok) {
      handleShowMessage(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchUsers();
    } else {
      handleShowMessage(res.error?.message || 'Failed to update user', true);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      handleShowMessage('Password must be at least 6 characters', true);
      return;
    }
    const res = await apiFetch(`/users/${selectedUserId}/password`, {
      method: 'PATCH',
      body: JSON.stringify({ newPassword })
    });

    if (res.ok) {
      handleShowMessage('Password updated successfully');
      setShowPasswordModal(false);
      setNewPassword('');
    } else {
      handleShowMessage(res.error?.message || 'Failed to update password', true);
    }
  };

  const handleClearAllData = async (e) => {
    e.preventDefault();
    if (confirmClearText !== 'CONFIRM') {
      handleShowMessage('Please type CONFIRM exactly to proceed.', true);
      return;
    }
    
    setLoading(true);
    const res = await apiFetch('/users/clear-data', {
      method: 'POST'
    });

    if (res.ok) {
      handleShowMessage('All system data has been successfully wiped.');
      setShowClearDataModal(false);
      setConfirmClearText('');
    } else {
      handleShowMessage(res.error?.message || 'Failed to clear system data', true);
    }
    setLoading(false);
  };

  if (currentUser.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="glass-panel text-center" style={{ padding: '3rem', maxWidth: '400px' }}>
          <Shield size={48} className="text-danger mx-auto mb-4" />
          <h2 className="text-danger">Access Denied</h2>
          <p className="text-secondary mt-2">You do not have permission to access the Settings module. Please contact an Administrator.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Floating Modern Toast Notification */}
      {(errorMsg || successMsg) && (
        <div 
          className="px-4 py-3 flex items-center gap-3 toast-animation-bottom" 
          style={{ 
            position: 'fixed',
            bottom: '2.5rem',
            left: '50%',
            zIndex: 9999,
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: `1px solid ${errorMsg ? 'rgba(239, 68, 68, 0.4)' : 'rgba(16, 185, 129, 0.4)'}`,
            boxShadow: `0 8px 32px ${errorMsg ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`,
            borderRadius: 'var(--radius-full)',
            minWidth: 'max-content',
            paddingRight: '1.5rem'
          }}
        >
          {errorMsg ? (
            <AlertCircle size={20} style={{ color: 'var(--status-danger)' }} />
          ) : (
            <CheckCircle size={20} style={{ color: 'var(--status-success)' }} />
          )}
          <div className="flex-1">
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>
              {errorMsg || successMsg}
            </p>
          </div>
          <button 
            onClick={() => { setErrorMsg(''); setSuccessMsg(''); }} 
            className="btn-glass"
            style={{ padding: '0.2rem', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}
          >
            <X size={14} className="text-tertiary hover:text-primary" />
          </button>
        </div>
      )}

      <div className="flex justify-between items-end mb-6">
        <div>
          <h1>System Settings</h1>
          <p>Manage system configuration and user access controls.</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div style={{ padding: '0.75rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: 'var(--radius-md)' }}>
                <Users className="text-primary" size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0 }}>User Management</h3>
                <p style={{ margin: 0, fontSize: '0.85rem' }}>Manage system access and staff roles</p>
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
              <UserPlus size={18} /> New User
            </button>
          </div>
        </div>

        <div className="glass-panel" style={{ overflowX: 'auto', padding: '1rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5" className="text-center py-4">Loading users...</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan="5" className="text-center py-4">No users found</td></tr>
                ) : (
                  users.map(user => (
                    <tr key={user.id}>
                      <td className="font-bold text-primary">{user.name}</td>
                      <td>@{user.username}</td>
                      <td style={{ textTransform: 'capitalize' }}>
                        <span className={`badge ${user.role === 'admin' ? 'badge-primary' : 'badge-warning'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${user.is_active ? 'badge-success' : 'badge-danger'}`}>
                          {user.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="flex justify-end gap-2">
                          <button 
                            className="btn-glass" 
                            style={{ padding: '0.4rem', border: 'none', background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-primary)' }}
                            title="Change Password"
                            onClick={() => { setSelectedUserId(user.id); setShowPasswordModal(true); }}
                          >
                            <KeyRound size={16} />
                          </button>
                          {user.id !== currentUser.id && (
                            <button 
                              className="btn-glass" 
                              style={{ 
                                padding: '0.4rem', 
                                border: 'none', 
                                background: user.is_active ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                color: user.is_active ? 'var(--status-danger)' : 'var(--status-success)'
                              }}
                              title={user.is_active ? "Deactivate User" : "Activate User"}
                              onClick={() => handleToggleActive(user.id, user.is_active)}
                            >
                              <Power size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
      </div>

      <div className="grid-cards mb-6" style={{ gridTemplateColumns: '1fr' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          <div className="flex items-center gap-3 mb-4">
            <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)' }}>
              <AlertTriangle className="text-danger" size={24} />
            </div>
            <div>
              <h3 style={{ margin: 0, color: 'var(--status-danger)' }}>Danger Zone</h3>
              <p style={{ margin: 0, fontSize: '0.85rem' }}>Destructive actions that cannot be undone</p>
            </div>
          </div>
          <div className="flex justify-between items-center" style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.05)', borderRadius: 'var(--radius-md)' }}>
            <div>
              <h4 style={{ margin: 0, marginBottom: '0.25rem' }}>Factory Reset (Clear All Data)</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                This will completely wipe all sales, inventory, products, and categories. <strong>User accounts will NOT be deleted.</strong>
              </p>
            </div>
            <button className="btn" style={{ background: 'var(--status-danger)', color: 'white', border: 'none' }} onClick={() => setShowClearDataModal(true)}>
              Wipe System Data
            </button>
          </div>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h3 className="mb-4">Create New User</h3>
            <form onSubmit={handleCreateUser} className="flex flex-col gap-4">
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.25rem', display: 'block' }}>Full Name</label>
                <input required type="text" className="input-glass" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="John Doe" />
              </div>
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.25rem', display: 'block' }}>Username</label>
                <input required type="text" className="input-glass" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} placeholder="johndoe" />
              </div>
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.25rem', display: 'block' }}>Password</label>
                <input required type="password" minLength={6} className="input-glass" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder="••••••••" />
              </div>
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.25rem', display: 'block' }}>Role</label>
                <select className="input-glass" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                  <option value="cashier">Cashier</option>
                  <option value="storekeeper">Storekeeper</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <button type="button" className="btn btn-glass" onClick={() => setShowCreateModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
            <h3 className="mb-4">Change Password</h3>
            <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.25rem', display: 'block' }}>New Password</label>
                <input required type="password" minLength={6} className="input-glass" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••••" />
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <button type="button" className="btn btn-glass" onClick={() => setShowPasswordModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Update Password</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clear Data Confirmation Modal */}
      {showClearDataModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', padding: '2.5rem', border: '1px solid rgba(239, 68, 68, 0.5)' }}>
            <div className="flex flex-col items-center text-center mb-6">
              <AlertTriangle size={48} className="text-danger mb-4" />
              <h3 className="text-danger" style={{ marginBottom: '0.5rem' }}>Are you absolutely sure?</h3>
              <p className="text-secondary" style={{ fontSize: '0.9rem' }}>
                This action is <strong>irreversible</strong>. It will permanently delete all sales history, products, categories, and inventory. Only user accounts will remain.
              </p>
            </div>
            <form onSubmit={handleClearAllData} className="flex flex-col gap-4">
              <div>
                <label className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.25rem', display: 'block' }}>
                  Please type <strong>CONFIRM</strong> to verify.
                </label>
                <input 
                  required 
                  type="text" 
                  className="input-glass" 
                  style={{ borderColor: confirmClearText === 'CONFIRM' ? 'var(--status-danger)' : 'var(--border-light)' }}
                  value={confirmClearText} 
                  onChange={e => setConfirmClearText(e.target.value)} 
                  placeholder="CONFIRM" 
                />
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <button type="button" className="btn btn-glass" onClick={() => { setShowClearDataModal(false); setConfirmClearText(''); }}>Cancel</button>
                <button type="submit" className="btn" style={{ background: 'var(--status-danger)', color: 'white', border: 'none' }} disabled={confirmClearText !== 'CONFIRM' || loading}>
                  {loading ? 'Wiping...' : 'Wipe All Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
