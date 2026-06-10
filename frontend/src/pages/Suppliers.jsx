import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Edit2, XCircle, Phone, Mail, MapPin, User, Building2, AlertCircle, CheckCircle, X } from 'lucide-react';
import { apiFetch } from '../utils/api';

// ─── Toast notification ───────────────────────────────────────────────────────
function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  const isSuccess = toast.type === 'success';
  return (
    <div style={{
      position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 999,
      display: 'flex', alignItems: 'center', gap: '0.75rem',
      padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)',
      background: isSuccess ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
      border: `1px solid ${isSuccess ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)'}`,
      backdropFilter: 'blur(12px)', boxShadow: 'var(--shadow-lg)',
      color: isSuccess ? 'var(--status-success)' : 'var(--status-danger)',
      fontWeight: 500, minWidth: '280px',
    }}>
      {isSuccess ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
      <span style={{ flex: 1 }}>{toast.message}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>
        <X size={16} />
      </button>
    </div>
  );
}

// ─── Supplier Form Modal ──────────────────────────────────────────────────────
function SupplierModal({ supplier, onClose, onSaved }) {
  const isEdit = !!supplier?.id;
  const [form, setForm] = useState({
    name: supplier?.name || '',
    contact_person: supplier?.contact_person || '',
    phone: supplier?.phone || '',
    email: supplier?.email || '',
    address: supplier?.address || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name.trim()) { setError('Supplier name is required'); return; }
    setSaving(true); setError('');
    try {
      const res = isEdit
        ? await apiFetch(`/suppliers/${supplier.id}`, { method: 'PATCH', body: JSON.stringify(form) })
        : await apiFetch('/suppliers', { method: 'POST', body: JSON.stringify(form) });

      if (!res.ok || !res.data?.success) throw new Error(res.data?.error?.message || 'Failed');
      onSaved(res.data.data, isEdit ? 'updated' : 'created');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(4px)', zIndex: 200,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '520px', padding: '2rem' }}>
        <div className="flex justify-between items-center mb-6">
          <h3 style={{ margin: 0 }}>{isEdit ? 'Edit Supplier' : 'New Supplier'}</h3>
          <button onClick={onClose} className="btn-glass" style={{ padding: '0.4rem', borderRadius: '50%', border: 'none', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        {error && (
          <div style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--status-danger)', marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Company Name <span style={{ color: 'var(--status-danger)' }}>*</span>
            </label>
            <input name="name" className="input-glass" placeholder="Lanka Auto Parts Ltd" value={form.name} onChange={handleChange} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Contact Person</label>
              <input name="contact_person" className="input-glass" placeholder="Kamal Silva" value={form.contact_person} onChange={handleChange} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Phone</label>
              <input name="phone" className="input-glass" placeholder="011 234 5678" value={form.phone} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Email</label>
            <input name="email" type="email" className="input-glass" placeholder="contact@supplier.lk" value={form.email} onChange={handleChange} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Address</label>
            <textarea name="address" className="input-glass" rows={2} placeholder="No. 12, Main Street, Colombo 03" value={form.address} onChange={handleChange} style={{ resize: 'none' }} />
          </div>
          <div className="flex gap-3 mt-4" style={{ justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} className="btn btn-glass">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Supplier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | { supplier: obj|null }
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const loadSuppliers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/suppliers');
      if (res.ok && res.data?.success) setSuppliers(res.data.data);
      else showToast(res.data?.error?.message || 'Failed to load suppliers', 'error');
    } catch {
      showToast('Network error — could not load suppliers', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSuppliers(); }, [loadSuppliers]);

  const handleSaved = (supplier, action) => {
    setModal(null);
    showToast(`Supplier ${action} successfully`);
    loadSuppliers();
  };

  const handleDeactivate = async (supplier) => {
    if (!window.confirm(`Deactivate "${supplier.name}"? They will no longer appear in supplier lists.`)) return;
    try {
      const res = await apiFetch(`/suppliers/${supplier.id}/deactivate`, { method: 'PATCH' });
      if (res.ok && res.data?.success) { showToast('Supplier deactivated'); loadSuppliers(); }
      else showToast(res.data?.error?.message || 'Failed', 'error');
    } catch {
      showToast('Network error', 'error');
    }
  };

  const filtered = suppliers.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.contact_person || '').toLowerCase().includes(search.toLowerCase()) ||
    (s.email || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ paddingBottom: '2rem' }}>
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.25rem' }}>Suppliers</h1>
          <p style={{ fontSize: '0.9rem' }}>Manage supplier contacts and details</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ supplier: null })}>
          <Plus size={18} /> Add Supplier
        </button>
      </div>

      {/* Search bar */}
      <div className="glass-panel" style={{ padding: '1rem 1.5rem', marginBottom: '1.5rem' }}>
        <div className="search-container">
          <Search className="search-icon" size={18} />
          <input
            className="input-glass search-input"
            placeholder="Search by name, contact, or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel" style={{ overflowX: 'auto', padding: '1rem' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
            <div style={{ width: '36px', height: '36px', border: '3px solid var(--border-light)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
            Loading suppliers…
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
            <Building2 size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
            <p>{search ? 'No suppliers match your search.' : 'No suppliers yet — add your first one.'}</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Contact</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                        {s.name.charAt(0).toUpperCase()}
                      </div>
                      {s.name}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
                      <User size={14} style={{ opacity: 0.5 }} />
                      {s.contact_person || <span style={{ color: 'var(--text-tertiary)', fontStyle: 'italic' }}>—</span>}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Phone size={14} style={{ opacity: 0.5 }} />
                      {s.phone || <span style={{ color: 'var(--text-tertiary)', fontStyle: 'italic' }}>—</span>}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Mail size={14} style={{ opacity: 0.5 }} />
                      {s.email || <span style={{ color: 'var(--text-tertiary)', fontStyle: 'italic' }}>—</span>}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <MapPin size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
                      {s.address || <span style={{ color: 'var(--text-tertiary)', fontStyle: 'italic' }}>—</span>}
                    </div>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button
                        className="btn btn-glass"
                        onClick={() => setModal({ supplier: s })}
                        style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', gap: '0.3rem' }}
                        title="Edit"
                      >
                        <Edit2 size={14} /> Edit
                      </button>
                      <button
                        className="btn"
                        onClick={() => handleDeactivate(s)}
                        style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', gap: '0.3rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--status-danger)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}
                        title="Deactivate"
                      >
                        <XCircle size={14} /> Deactivate
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Stats footer */}
      {!loading && suppliers.length > 0 && (
        <div style={{ marginTop: '1rem', color: 'var(--text-tertiary)', fontSize: '0.85rem', textAlign: 'right' }}>
          Showing {filtered.length} of {suppliers.length} active supplier{suppliers.length !== 1 ? 's' : ''}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <SupplierModal
          supplier={modal.supplier}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
